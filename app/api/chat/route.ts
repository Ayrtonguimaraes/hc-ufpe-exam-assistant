import { conversationQuery } from "@/lib/conversation-query"
import examesData from "@/data/exames.json"
import { searchExames, normalize, examModalityChoices } from "@/lib/search"
import { stemQuery } from "@/lib/stem"
import { wantsAggregateList } from "@/lib/aggregate"
import { generateMockResponse, isExamNotFoundReply } from "@/lib/mock-response"
import { asksMedicationDecision } from "@/lib/medication-policy"
import { deterministicIntent, wantsListaRaiox } from "@/lib/request-policy"
import { restrictionsForQuestion } from "@/lib/service-restrictions"
import { asksInpatientFlow } from "@/lib/inpatient-checklist"
import { interpretQuestion, answerFromInterpretation, asksNonPreparationTopic, oneExamAtATime, MODALITY_CUE } from "@/lib/question-interpreter"
import { answerDropsNamedTerm, namesSeveralExams } from "@/lib/named-terms"
import { noCatalogExamAnswer } from "@/lib/standard-answer"
import type { ChatMessage, Exame, Profile } from "@/lib/types"

export const runtime = "nodejs"

const exames = examesData as Exame[]

// Resolve o(s) exame(s) da conversa. Busca na mensagem atual; se ela não
// identifica exame (ex.: follow-up "me explique os documentos para levar"),
// reutiliza o contexto das últimas mensagens do usuário.
function resolveExames(message: string, history: ChatMessage[]): Exame[] {
  return searchExames(conversationQuery(message, history), exames)
}

// Detecta perguntas sobre o fluxo operacional de raio-X (solicitação, AGHU, etc.)
const FLUXO_RX_REGEX =
  /\bfluxo\b|\baghu\b|solicit|maqueir|tecnic|passo a passo|como pedir|como solicitar|pedir exame|realizacao do exame|in loco/

function wantsFluxoRaiox(query: string): boolean {
  const q = stemQuery(normalize(query))
  const mentionsRaiox = /\braio\s?x\b|\brx\b|radiologia/.test(q)
  // Fluxo se cita raio-X + termo de fluxo, ou cita explicitamente AGHU/maqueiro.
  return (
    (mentionsRaiox && FLUXO_RX_REGEX.test(q)) ||
    /\baghu\b|maqueir/.test(q)
  )
}

export async function POST(req: Request) {
  let fallbackMessage = ""
  let fallbackProfile: Profile = "patient"
  let fallbackHistory: ChatMessage[] = []
  try {
    const body = (await req.json()) as {
      message: string
      profile: Profile
      history: ChatMessage[]
      examSigla?: string
      examModalidade?: string
    }

    const { message, profile = "patient", history = [], examSigla, examModalidade } = body
    fallbackMessage = message
    fallbackProfile = profile
    fallbackHistory = history

    if (!message || typeof message !== "string") {
      return Response.json({ error: "Mensagem inválida." }, { status: 400 })
    }

    // Clique no seletor guiado: o exame já foi escolhido pelo usuário; não buscar de novo pelo texto.
    const picked = typeof examSigla === "string" && examSigla ? exames.filter((e) => e.sigla === examSigla && (!examModalidade || e.modalidade === examModalidade)) : []
    if (picked.length === 1 && !asksMedicationDecision(message)) {
      const result = generateMockResponse(message, profile, history, picked)
      return Response.json({ ...result, mocked: true, reason: "picker-selection" })
    }

    // Professional asking about the inpatient flow: answered from the documented flow, never by the language model.
    if (profile === "professional" && asksInpatientFlow(message)) {
      const result = generateMockResponse(message, profile, history)
      return Response.json({ ...result, mocked: true, reason: "inpatient-flow" })
    }

    // Exams with preparation sheets but no code in the catalog (enema, CT-guided lung biopsy) answer from the sheets.
    const noCatalog = noCatalogExamAnswer(message, profile, history)
    if (noCatalog) return Response.json({ ...noCatalog, mocked: true, reason: "standard-sheet" })

    // Free text: a language model interprets the question into validated fields; the catalog answers.
    // Medication decisions, service restrictions and catalog listings keep their deterministic paths.
    const directIntent = deterministicIntent(message)
    // A body region that exists in several modalities, with no hint of the exam type: ask the modality deterministically.
    const modalityUnknown = examModalityChoices(conversationQuery(message, history), exames).length > 0 && !MODALITY_CUE.test(normalize(message))
    // The message itself names exactly one catalog exam (e.g. "urografia excretora"): the catalog search already knows the
    // exam, and the model could only replace it with a looser translation ("vias urinárias" → another modality).
    // Two technical exam names in one message (e.g. "urografia e histerossalpingografia"): one exam at a time, as with common names.
    if (namesSeveralExams(message, exames) && !asksNonPreparationTopic(message)) return Response.json({ ...oneExamAtATime(profile, history), mocked: true, reason: "several-exams" })
    // Questions about scheduling, duration, companion or results, and messages naming several exams, still go to the model.
    const namesOneExam = searchExames(message, exames).length === 1 && !asksNonPreparationTopic(message) && !namesSeveralExams(message, exames)
    if (process.env.GROQ_API_KEY && !modalityUnknown && !namesOneExam && !asksMedicationDecision(message) && !restrictionsForQuestion(message, resolveExames(message, history)).length &&
        !["count", "missing", "attributes", "documents"].includes(directIntent ?? "") && !wantsAggregateList(message) && !wantsListaRaiox(message) && !wantsFluxoRaiox(message)) {
      const interpretation = await interpretQuestion(message, history)
      const result = interpretation ? answerFromInterpretation(interpretation, profile, history, message) : null
      // The user wrote a technical exam name (e.g. "uretrocistografia") and the model's answer is about an exam without it
      // (it had translated the name into "vias urinárias"): ignore the model and let the catalog search answer.
      // The model's reading found no exam, but the catalog search on the conversation does (e.g. "tomografia de abdome"
      // read as "abdome total", a name no CT has; or a short "pediátrica" after a clarification): the catalog answers.
      const modelLostExam = !!result && isExamNotFoundReply(result.reply) && resolveExames(message, history).length > 0
      if (result && !modelLostExam && !answerDropsNamedTerm(message, result.sources, exames)) return Response.json({ ...result, mocked: true, reason: "llm-interpretation", interpretation })
    }

    if (asksMedicationDecision(message) || restrictionsForQuestion(message, resolveExames(message, history)).length || deterministicIntent(message) || (!wantsAggregateList(message) && examModalityChoices(conversationQuery(message, history), exames).length > 0)) {
      const result = generateMockResponse(message, profile, history)
      return Response.json({ reply: result.reply, sources: result.sources, mocked: true, reason: asksMedicationDecision(message) ? "medication-policy" : "request-policy" })
    }

    // Exam guidance uses the same constrained renderer with or without an AI key.
    if (resolveExames(message, history).length && !wantsAggregateList(message) && !wantsListaRaiox(message) && !wantsFluxoRaiox(message)) {
      const result = generateMockResponse(message, profile, history)
      return Response.json({ ...result, mocked: true, reason: "grounded-answer-policy" })
    }

    // The only language model is Groq, which interprets questions (above). Everything else is answered from the data.
    const answer = generateMockResponse(message, profile, history)
    return Response.json({ reply: answer.reply, sources: answer.sources, mocked: true })
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err)
    console.log("[v0] /api/chat IA indisponível, usando fallback determinístico:", raw)

    // IA indisponível (saldo, autenticação, rede, etc.): responde a partir da base.
    if (fallbackMessage) {
      const mock = generateMockResponse(fallbackMessage, fallbackProfile, fallbackHistory)
      return Response.json({ reply: mock.reply, sources: mock.sources, mocked: true })
    }
    return Response.json(
      { error: "Erro ao processar a solicitação. Tente novamente." },
      { status: 500 },
    )
  }
}
