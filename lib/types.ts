export type Profile = "patient" | "professional"

export type ChatMessage = {
  role: "user" | "assistant"
  content: string
}

export type PreparoStatus = "ok" | "parcial" | "pendente"

export type Exame = {
  sigla: string
  nome: string
  nome_usual: string
  /** Nome amigável ao paciente, com acentos e capitalização corretos. */
  label_paciente?: string
  sinonimos: string[]
  modalidade: string
  association_review?: { preparo_id: string; status: string; reason: string }
  preparo_id: string
}

export type EvidenceReference = {
  factId: string
  text: string
  /** Same fact addressed to a professional (third person), when the patient wording does not fit. */
  textProfessional?: string
  topic: string
  sourceTitle: string
  sourceHash: string
  locator: string
  quote: string
  validation: "pending-udi"
}

/**
 * A preparation group: metadata only. Its guidance lives in data/orientacoes-preparo.json (the single source,
 * docs/decisoes.md D-008); `fallback` is the "not registered" message of a pending group.
 */
export type Preparo = {
  fact_ids?: string[]
  titulo: string
  status: PreparoStatus
  fallback?: string
}

export type PreparosFile = {
  meta: {
    orientacoes_gerais: {
      telefones: Record<string, string>
    }
  }
  preparos: Record<string, Preparo>
}

export type Source = {
  evidence?: EvidenceReference[]
  evidenceStatus?: "documentary-only" | "legacy-untraced"

  nome: string
  /** Código AGHU (sigla). Exposto SOMENTE no perfil profissional. */
  sigla?: string
}

export type StoredMessage = ChatMessage & {
  sources?: Source[]
}

export type ChatSession = {
  id: string
  profile: Profile
  title: string
  messages: StoredMessage[]
  createdAt: number
  updatedAt: number
}
