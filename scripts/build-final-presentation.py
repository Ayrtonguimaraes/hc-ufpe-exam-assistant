"""Gera a apresentação final de entrega e continuidade do projeto HC-UFPE."""

from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "docs" / "Apresentacao_Final_HC-UFPE.pptx"

NAVY = RGBColor(0x0B, 0x25, 0x45)
NAVY_2 = RGBColor(0x14, 0x3A, 0x6E)
BLUE = RGBColor(0x1D, 0x6F, 0xE0)
BLUE_DARK = RGBColor(0x14, 0x41, 0x8A)
BLUE_LIGHT = RGBColor(0xDC, 0xE8, 0xFA)
BLUE_PALE = RGBColor(0xEA, 0xF1, 0xFB)
TEXT_MUTED = RGBColor(0x5A, 0x72, 0x99)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
OFF_WHITE = RGBColor(0xFB, 0xFC, 0xFE)
LINE = RGBColor(0xE3, 0xEA, 0xF4)
GREEN = RGBColor(0x1D, 0x86, 0x67)
GREEN_PALE = RGBColor(0xE8, 0xF6, 0xF1)
AMBER = RGBColor(0xA8, 0x61, 0x00)
AMBER_PALE = RGBColor(0xFF, 0xF4, 0xD6)
RED = RGBColor(0xA5, 0x32, 0x3A)
RED_PALE = RGBColor(0xFD, 0xEA, 0xEC)

FONT_SANS = "Inter Tight"
FONT_SERIF = "Georgia"


def fill(shape, color):
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    shape.line.fill.background()


def add_text(slide, text, x, y, w, h, size=16, color=NAVY, bold=False,
             font=FONT_SANS, align=PP_ALIGN.LEFT, valign=MSO_ANCHOR.TOP,
             margin=0, italic=False):
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = box.text_frame
    tf.clear()
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Inches(margin)
    tf.vertical_anchor = valign
    p = tf.paragraphs[0]
    p.alignment = align
    p.space_after = Pt(0)
    run = p.add_run()
    run.text = text
    run.font.name = font
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color
    return box


def add_rule(slide, x, y, w, color=LINE, height=0.02):
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(height))
    fill(shape, color)
    return shape


def add_card(slide, x, y, w, h, title, body="", accent=BLUE,
             background=WHITE, title_size=14, body_size=11.5):
    card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    fill(card, background)
    card.line.color.rgb = LINE
    card.line.width = Pt(0.8)
    stripe = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(0.09), Inches(h))
    fill(stripe, accent)
    add_text(slide, title, x + 0.22, y + 0.16, w - 0.38, 0.34, title_size, NAVY, True)
    if body:
        add_text(slide, body, x + 0.22, y + 0.58, w - 0.40, h - 0.72, body_size, TEXT_MUTED)
    return card


def add_metric(slide, x, y, w, value, label, accent=BLUE):
    shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(1.25))
    fill(shape, WHITE)
    shape.line.color.rgb = LINE
    shape.line.width = Pt(0.8)
    add_text(slide, value, x + 0.20, y + 0.15, w - 0.40, 0.55, 28, accent, True, FONT_SERIF)
    add_text(slide, label, x + 0.20, y + 0.76, w - 0.40, 0.32, 11, TEXT_MUTED, True)


def add_pill(slide, text, x, y, w, color=BLUE, background=BLUE_PALE):
    pill = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(0.34))
    fill(pill, background)
    add_text(slide, text, x, y + 0.01, w, 0.28, 9.5, color, True, align=PP_ALIGN.CENTER)


def add_base(slide, number, section, title, subtitle=None, source=None):
    bg = slide.background.fill
    bg.solid()
    bg.fore_color.rgb = OFF_WHITE
    add_text(slide, f"{number:02d} / 10", 11.85, 0.34, 0.95, 0.25, 9.5, TEXT_MUTED, True, align=PP_ALIGN.RIGHT)
    add_text(slide, f"●  {section.upper()}", 0.62, 0.42, 6.5, 0.30, 11, BLUE, True)
    add_text(slide, title, 0.62, 0.88, 11.9, 0.64, 25, NAVY, True, FONT_SERIF)
    if subtitle:
        add_text(slide, subtitle, 0.62, 1.58, 11.7, 0.42, 12.5, TEXT_MUTED)
    add_rule(slide, 0.62, 7.10, 12.1)
    add_text(slide, "HC-UFPE · Assistente de Exames de Imagem", 0.62, 7.18, 6.0, 0.18, 8.5, TEXT_MUTED)
    if source:
        add_text(slide, source, 7.0, 7.18, 5.72, 0.18, 8.5, TEXT_MUTED, align=PP_ALIGN.RIGHT)


def blank(prs):
    return prs.slides.add_slide(prs.slide_layouts[6])


def build():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    # Capa
    slide = blank(prs)
    bg = slide.background.fill
    bg.solid(); bg.fore_color.rgb = NAVY
    side = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(10.55), 0, Inches(2.78), Inches(7.5))
    fill(side, NAVY_2)
    add_text(slide, "◆  HC-UFPE · DIAGNÓSTICO POR IMAGEM", 0.72, 0.58, 6.7, 0.32, 11, RGBColor(0xAE, 0xC3, 0xE6), True)
    add_pill(slide, "TÓPICOS AVANÇADOS 4", 0.72, 1.22, 2.35, WHITE, BLUE)
    add_text(slide, "Entrega e continuidade", 0.72, 2.05, 9.1, 0.78, 34, WHITE, True, FONT_SERIF)
    add_text(slide, "Assistente conversacional de exames de imagem", 0.72, 2.88, 9.0, 0.52, 21, RGBColor(0x7F, 0xB0, 0xF2), True)
    add_text(slide, "O que foi construído, como foi validado e o que permanece aberto para a UDI e para os responsáveis institucionais.", 0.72, 3.62, 8.8, 0.84, 15, BLUE_LIGHT)
    add_rule(slide, 0.72, 5.45, 8.75, RGBColor(0x2A, 0x45, 0x70))
    add_text(slide, "VERSÃO", 0.72, 5.67, 1.2, 0.24, 9.5, RGBColor(0xAE, 0xC3, 0xE6), True)
    add_text(slide, "entrega-2026-11-30 · commit 1f9e9b9", 0.72, 5.98, 4.3, 0.34, 12, WHITE, True)
    add_text(slide, "ESCOPO", 5.50, 5.67, 1.2, 0.24, 9.5, RGBColor(0xAE, 0xC3, 0xE6), True)
    add_text(slide, "Produto · dados · testes · documentação", 5.50, 5.98, 4.1, 0.34, 12, WHITE, True)
    add_text(slide, "01", 11.17, 0.68, 1.4, 0.9, 42, RGBColor(0x7F, 0xB0, 0xF2), True, FONT_SERIF, PP_ALIGN.CENTER)
    add_text(slide, "PROJETO\nACADÊMICO", 11.05, 1.75, 1.65, 0.72, 10, WHITE, True, align=PP_ALIGN.CENTER)
    add_text(slide, "Sem homologação\nclínica final", 10.92, 5.75, 1.92, 0.62, 11, BLUE_LIGHT, True, align=PP_ALIGN.CENTER)

    # 1. Problema
    slide = blank(prs)
    add_base(slide, 1, "Contexto", "A orientação existe — mas está dispersa.",
             "O desafio central foi transformar fontes heterogêneas em informação acessível, rastreável e segura.",
             "Fonte: docs/checkpoints.md")
    steps = [
        ("01", "SOLICITAÇÃO", "O médico registra o exame no AGHU."),
        ("02", "MARCAÇÃO", "Paciente ou enfermagem agenda por fluxos diferentes."),
        ("03", "ORIENTAÇÃO", "Jejum, preparo e documentos podem não chegar completos."),
        ("04", "IMPACTO", "Remarcação, vaga perdida e aumento da espera."),
    ]
    for i, (num, title, body) in enumerate(steps):
        x = 0.62 + i * 3.08
        add_card(slide, x, 2.30, 2.78, 2.12, f"{num}  {title}", body, BLUE if i < 3 else RED,
                 WHITE if i < 3 else RED_PALE, 13, 12)
        if i < 3:
            add_text(slide, "→", x + 2.80, 3.08, 0.28, 0.35, 17, BLUE, True, align=PP_ALIGN.CENTER)
    add_card(slide, 0.62, 4.80, 5.90, 1.42, "NECESSIDADE IDENTIFICADA",
             "Centralizar catálogo, preparos, fontes, conflitos e fluxos sem inventar informação ausente.", BLUE, BLUE_PALE, 13, 13)
    add_card(slide, 6.75, 4.80, 5.90, 1.42, "RESTRIÇÃO DO PROJETO",
             "Sem acesso a usuários finais e sem integração com AGHU; validação dependia dos profissionais responsáveis.", AMBER, AMBER_PALE, 13, 13)

    # 2. Requisitos
    slide = blank(prs)
    add_base(slide, 2, "Requisitos", "Uma mesma base, três formas de uso.",
             "A interface adapta o conteúdo ao público, mas perfil não significa autenticação.",
             "Fonte: docs/requisitos.md")
    add_card(slide, 0.62, 2.25, 3.82, 2.55, "PACIENTE",
             "• seleção guiada do exame\n• linguagem acessível\n• preparo e documentos\n• aviso quando falta informação\n• sem dose ou decisão de prescrição", BLUE, WHITE, 15, 12.5)
    add_card(slide, 4.76, 2.25, 3.82, 2.55, "PROFISSIONAL",
             "• código AGHU e fonte\n• condições do paciente\n• checklist do internado\n• dose conforme a folha\n• conflitos e pendências visíveis", GREEN, WHITE, 15, 12.5)
    add_card(slide, 8.90, 2.25, 3.82, 2.55, "UDI / RESPONSÁVEIS",
             "• validar documentos vigentes\n• resolver conflitos\n• aprovar associações\n• definir retenção e acesso\n• registrar responsável e data", AMBER, WHITE, 15, 12.5)
    add_text(slide, "PRINCÍPIOS", 0.62, 5.25, 1.5, 0.25, 10, TEXT_MUTED, True)
    for i, (label, width) in enumerate([("Fonte visível", 1.72), ("Fallback seguro", 1.78), ("Sem conhecimento externo", 2.40), ("Responsivo", 1.40), ("Dados versionados", 1.86)]):
        x = 0.62 + sum([1.72,1.78,2.40,1.40,1.86][:i]) + 0.16*i
        add_pill(slide, label, x, 5.68, width)

    # 3. Produto
    slide = blank(prs)
    add_base(slide, 3, "Solução", "Do exame escolhido à orientação rastreável.",
             "O modelo interpreta a pergunta; a resposta final vem dos dados locais e das regras versionadas.",
             "Fonte: README.md · docs/arquitetura-atual-e-dados-de-conversa.md")
    flow = [
        ("1", "PERFIL", "Paciente ou profissional"),
        ("2", "EXAME", "Picker ou texto livre"),
        ("3", "INTERPRETAÇÃO", "Campos validados"),
        ("4", "RESPOSTA", "Itens + regras + fontes"),
        ("5", "CONTINUIDADE", "Histórico local"),
    ]
    for i, (num, title, body) in enumerate(flow):
        x = 0.62 + i * 2.45
        circle = slide.shapes.add_shape(MSO_SHAPE.OVAL, Inches(x), Inches(2.35), Inches(0.48), Inches(0.48))
        fill(circle, BLUE)
        add_text(slide, num, x, 2.42, 0.48, 0.25, 12, WHITE, True, align=PP_ALIGN.CENTER)
        add_text(slide, title, x, 3.05, 2.10, 0.28, 11, NAVY, True)
        add_text(slide, body, x, 3.46, 2.10, 0.55, 11.5, TEXT_MUTED)
        if i < 4:
            add_rule(slide, x + 0.55, 2.58, 1.72, BLUE_LIGHT, 0.04)
    add_card(slide, 0.62, 4.72, 3.82, 1.28, "SELETOR GUIADO",
             "Usa diretamente a sigla e a modalidade escolhidas.", BLUE, BLUE_PALE, 12.5, 11.5)
    add_card(slide, 4.76, 4.72, 3.82, 1.28, "TEXTO LIVRE",
             "Groq extrai campos; saída inválida volta ao caminho determinístico.", GREEN, GREEN_PALE, 12.5, 11.5)
    add_card(slide, 8.90, 4.72, 3.82, 1.28, "SEM BANCO DE CHAT",
             "Conversas ficam no navegador; não há conta nem sincronização.", AMBER, AMBER_PALE, 12.5, 11.5)

    # 4. Arquitetura
    slide = blank(prs)
    add_base(slide, 4, "Arquitetura", "Determinístico primeiro. Modelo apenas quando ajuda.",
             "Sem embeddings, índice vetorial ou servidor próprio de banco de dados.",
             "Fonte: docs/arquitetura-atual-e-dados-de-conversa.md")
    layers = [
        (2.20, "INTERFACE NEXT.JS", "Chat · picker · perfis · histórico · checklist", BLUE_PALE, BLUE),
        (3.30, "ROUTE HANDLER", "Validação · políticas · escolha do caminho · proteção da chave", WHITE, NAVY_2),
        (4.40, "COMPOSITOR DETERMINÍSTICO", "Catálogo + itens padronizados + conflitos + fontes", GREEN_PALE, GREEN),
        (5.50, "DADOS VERSIONADOS", "exames.json · orientacoes-preparo.json · fontes.json · conflitos.json", WHITE, BLUE_DARK),
    ]
    for y, title, body, bg_color, accent in layers:
        box = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.85), Inches(y), Inches(8.00), Inches(0.82))
        fill(box, bg_color); box.line.color.rgb = LINE
        add_text(slide, title, 1.10, y + 0.14, 2.55, 0.25, 11.5, accent, True)
        add_text(slide, body, 3.65, y + 0.14, 4.90, 0.35, 11.5, TEXT_MUTED)
        if y < 5.5:
            add_text(slide, "↓", 4.62, y + 0.79, 0.45, 0.24, 13, BLUE, True, align=PP_ALIGN.CENTER)
    add_card(slide, 9.28, 2.20, 3.18, 1.55, "GROQ · OPCIONAL",
             "Interpreta até 4 mensagens recentes e a pergunta atual. Não redige o preparo.", BLUE, BLUE_PALE, 12.5, 11)
    add_card(slide, 9.28, 4.02, 3.18, 1.55, "VERCEL",
             "Hospedagem serverless e Analytics. Retenção de logs depende da conta.", NAVY_2, WHITE, 12.5, 11)
    add_card(slide, 9.28, 5.84, 3.18, 0.74, "CLAUDE REMOVIDO",
             "Decisão D-008", RED, RED_PALE, 11.5, 10.5)

    # 5. Dados
    slide = blank(prs)
    add_base(slide, 5, "Dados", "Fonte única, itens atômicos e conflitos preservados.",
             "A migração reduziu texto livre e tornou as respostas verificáveis contra os dados.",
             "Fonte: docs/padrao-dados.md · docs/decisoes.md")
    add_metric(slide, 0.62, 2.20, 2.72, "814", "EXAMES NO CATÁLOGO")
    add_metric(slide, 3.58, 2.20, 2.72, "75", "ITENS PADRONIZADOS", GREEN)
    add_metric(slide, 6.54, 2.20, 2.72, "9", "DECISÕES REGISTRADAS", NAVY_2)
    add_metric(slide, 9.50, 2.20, 2.72, "1", "FONTE DE RESPOSTA", AMBER)
    add_card(slide, 0.62, 3.86, 3.82, 2.02, "CADA ITEM REGISTRA",
             "tipo · público · condição · prazo · medicamento · indispensabilidade · fonte · trecho · estado", BLUE, WHITE, 13, 12)
    add_card(slide, 4.76, 3.86, 3.82, 2.02, "ESTADOS EXPLÍCITOS",
             "documental pendente · conflito pendente · sem fonte localizada · aprovação e vigência", GREEN, WHITE, 13, 12)
    add_card(slide, 8.90, 3.86, 3.82, 2.02, "REGRA DE SEGURANÇA",
             "Versões divergentes ficam lado a lado. O sistema não escolhe sozinho qual orientação clínica vale.", AMBER, AMBER_PALE, 13, 12)

    # 6. Entregas
    slide = blank(prs)
    add_base(slide, 6, "Entregas", "O protótipo virou um produto técnico reproduzível.",
             "As entregas combinam interface, dados, regras, testes e documentação.",
             "Fonte: docs/entrega-e-continuidade.md")
    delivered_left = [
        "✓  Chat responsivo e seletor guiado",
        "✓  Perfis paciente e profissional",
        "✓  Contexto entre mensagens",
        "✓  Checklist do paciente internado",
        "✓  Histórico local com exclusão",
    ]
    delivered_right = [
        "✓  Dados padronizados e fonte única",
        "✓  Referências e conflitos visíveis",
        "✓  Fallback determinístico",
        "✓  Avaliação e relatórios versionados",
        "✓  Arquitetura e decisões documentadas",
    ]
    add_card(slide, 0.62, 2.20, 5.86, 3.48, "EXPERIÊNCIA E FLUXO", "", BLUE, WHITE, 14, 12)
    add_card(slide, 6.78, 2.20, 5.86, 3.48, "CONFIABILIDADE E CONTINUIDADE", "", GREEN, WHITE, 14, 12)
    for i, item in enumerate(delivered_left):
        add_text(slide, item, 0.98, 2.95 + i * 0.48, 5.05, 0.30, 12.5, NAVY if i < 4 else TEXT_MUTED, True)
    for i, item in enumerate(delivered_right):
        add_text(slide, item, 7.14, 2.95 + i * 0.48, 5.05, 0.30, 12.5, NAVY if i < 4 else TEXT_MUTED, True)
    add_text(slide, "O que está entregue tecnicamente não equivale a conteúdo homologado pela UDI.", 0.62, 6.08, 12.0, 0.36, 12, AMBER, True, align=PP_ALIGN.CENTER)

    # 7. Validação
    slide = blank(prs)
    add_base(slide, 7, "Evidências", "Resultados medidos — com limites declarados.",
             "Os testes verificam o comportamento contra o cadastro; não validam clinicamente o cadastro.",
             "Fonte: evaluation/ · docs/conferencia-respostas.md")
    add_metric(slide, 0.62, 2.20, 2.72, "47/47", "DEV SET · 3 RODADAS", GREEN)
    add_metric(slide, 3.58, 2.20, 2.72, "35", "PRS INTEGRADOS", BLUE)
    add_metric(slide, 6.54, 2.20, 2.72, "25/44", "SUBTAREFAS NO LINEAR", NAVY_2)
    add_metric(slide, 9.50, 2.20, 2.72, "0", "FALHAS DE CONFORMIDADE", GREEN)
    add_card(slide, 0.62, 3.88, 5.84, 1.68, "O QUE FOI CONFERIDO",
             "Doses e marcas ao paciente, itens obrigatórios, avisos de conflito, fontes, jejum, restrições e comportamento por perfil.", BLUE, WHITE, 13, 12)
    add_card(slide, 6.78, 3.88, 5.84, 1.68, "O QUE NÃO FOI PROVADO",
             "Vigência clínica das folhas, aprovação institucional, experiência de usuários finais e correção de decisões ainda abertas.", AMBER, AMBER_PALE, 13, 12)
    add_text(slide, "Windows: 3 comparações de Markdown falham por CRLF/LF; 239 testes passam. Limitação registrada no handoff.", 0.62, 5.92, 12.0, 0.42, 11.5, TEXT_MUTED, True, align=PP_ALIGN.CENTER)

    # 8. Decisões
    slide = blank(prs)
    add_base(slide, 8, "Histórico técnico", "Decisões registradas com motivo e efeito medido.",
             "O registro evita que uma equipe futura repita discussões ou interprete limitações como descuido.",
             "Fonte: docs/decisoes.md")
    decisions = [
        ("D-001", "Medicamentos", "Paciente sem dose; profissional vê folha e fonte."),
        ("D-002–003", "Correções documentais", "Quantidade para levar e horário do enema reconciliados."),
        ("D-004–007", "Migração por modalidade", "TC, mama, densitometria, US e RM no formato único."),
        ("D-008", "Fonte única", "Claude removido; Groq apenas interpreta; textos centralizados."),
        ("D-009", "Restrições", "Fatos disparados pela pergunta também viraram itens padronizados."),
    ]
    for i, (code, title, body) in enumerate(decisions):
        y = 2.15 + i * 0.86
        add_pill(slide, code, 0.72, y + 0.04, 1.10, BLUE, BLUE_PALE)
        add_text(slide, title, 2.12, y, 2.30, 0.28, 12.5, NAVY, True)
        add_text(slide, body, 4.48, y, 7.72, 0.46, 11.5, TEXT_MUTED)
        if i < 4:
            add_rule(slide, 2.12, y + 0.64, 10.10)
    add_text(slide, "Princípio constante: preservar evidência, declarar incerteza e medir antes/depois.", 0.72, 6.48, 11.9, 0.34, 12.5, BLUE_DARK, True, align=PP_ALIGN.CENTER)

    # 9. Abertas
    slide = blank(prs)
    add_base(slide, 9, "Decisões abertas", "Sem reunião final, não houve homologação.",
             "A equipe técnica documentou perguntas e alternativas, mas não decidiu em nome da UDI.",
             "Fonte: docs/requisitos.md · Linear")
    banner = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.62), Inches(2.12), Inches(12.08), Inches(0.82))
    fill(banner, AMBER_PALE); banner.line.color.rgb = AMBER
    add_text(slide, "PENDÊNCIA EXTERNA ≠ FALHA TÉCNICA", 0.92, 2.33, 3.35, 0.28, 12.5, AMBER, True)
    add_text(slide, "As tarefas continuam abertas porque exigem responsável, data e evidência de aprovação.", 4.15, 2.32, 8.15, 0.30, 12, NAVY, True)
    open_items = [
        ("Conteúdo clínico", "preparos, medicamentos, doses e associações"),
        ("Documentos", "versões vigentes e conflitos entre folhas"),
        ("Fluxo institucional", "paciente internado, responsáveis e uso pelo setor"),
        ("Golden truth", "casos, respostas e referências aprovadas"),
        ("Privacidade", "retenção, acesso, exclusão e terceiros"),
        ("Disponibilização", "quem pode usar o protótipo e em qual contexto"),
    ]
    for i, (title, body) in enumerate(open_items):
        col = i % 2; row = i // 2
        x = 0.62 + col * 6.18; y = 3.35 + row * 0.94
        add_card(slide, x, y, 5.90, 0.76, title, body, AMBER, WHITE, 11.5, 10.5)

    # 10. Continuidade
    slide = blank(prs)
    add_base(slide, 10, "Continuidade", "Próxima equipe: validar antes de expandir.",
             "A maior prioridade é fechar decisões com os responsáveis e só então alterar o comportamento publicado.",
             "Fonte: docs/entrega-e-continuidade.md")
    roadmap = [
        ("1", "REUNIR", "Levar conflitos e perguntas consolidadas à UDI."),
        ("2", "REGISTRAR", "Responsável, função, data e evidência de cada decisão."),
        ("3", "ATUALIZAR", "Dados e estados sem apagar versões e conflitos anteriores."),
        ("4", "VALIDAR", "Testes automáticos, modelo real autorizado e revisão humana."),
        ("5", "PUBLICAR", "Nova versão identificável e documentação atualizada."),
    ]
    for i, (num, title, body) in enumerate(roadmap):
        x = 0.62 + i * 2.45
        circle = slide.shapes.add_shape(MSO_SHAPE.OVAL, Inches(x + 0.62), Inches(2.30), Inches(0.62), Inches(0.62))
        fill(circle, BLUE if i < 4 else GREEN)
        add_text(slide, num, x + 0.62, 2.42, 0.62, 0.24, 13, WHITE, True, align=PP_ALIGN.CENTER)
        add_text(slide, title, x, 3.20, 1.86, 0.26, 11.5, NAVY, True, align=PP_ALIGN.CENTER)
        add_text(slide, body, x, 3.66, 1.86, 1.02, 11, TEXT_MUTED, align=PP_ALIGN.CENTER)
        if i < 4:
            add_text(slide, "→", x + 1.95, 2.43, 0.42, 0.24, 15, BLUE, True, align=PP_ALIGN.CENTER)
    add_card(slide, 0.62, 5.26, 3.82, 1.04, "PENDÊNCIA TÉCNICA",
             "CI, guardrails, Playwright e instrumentação.", BLUE, BLUE_PALE, 11.5, 10.5)
    add_card(slide, 4.76, 5.26, 3.82, 1.04, "PENDÊNCIA DE DADOS",
             "Fontes, conflitos, SIGTAP e conjunto cego.", GREEN, GREEN_PALE, 11.5, 10.5)
    add_card(slide, 8.90, 5.26, 3.82, 1.04, "PENDÊNCIA INSTITUCIONAL",
             "Homologação, privacidade e governança.", AMBER, AMBER_PALE, 11.5, 10.5)

    # Encerramento
    slide = blank(prs)
    bg = slide.background.fill
    bg.solid(); bg.fore_color.rgb = NAVY
    add_text(slide, "●  ENCERRAMENTO", 0.72, 0.62, 3.0, 0.28, 11, RGBColor(0x7F, 0xB0, 0xF2), True)
    add_text(slide, "Produto entregue.\nDecisões preservadas.\nContinuidade preparada.", 0.72, 1.45, 8.6, 2.10, 31, WHITE, True, FONT_SERIF)
    add_text(slide, "O próximo avanço depende menos de adicionar funcionalidades e mais de validar, governar e manter as informações com os responsáveis.", 0.72, 4.05, 8.45, 0.88, 15, BLUE_LIGHT)
    add_rule(slide, 0.72, 5.45, 8.55, RGBColor(0x2A, 0x45, 0x70))
    add_text(slide, "DOCUMENTAÇÃO", 0.72, 5.70, 1.70, 0.22, 9.5, RGBColor(0xAE, 0xC3, 0xE6), True)
    add_text(slide, "docs/README.md", 0.72, 6.02, 2.5, 0.30, 12, WHITE, True)
    add_text(slide, "VERSÃO", 4.00, 5.70, 1.10, 0.22, 9.5, RGBColor(0xAE, 0xC3, 0xE6), True)
    add_text(slide, "entrega-2026-11-30", 4.00, 6.02, 2.7, 0.30, 12, WHITE, True)
    panel = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(9.80), Inches(1.10), Inches(2.65), Inches(5.20))
    fill(panel, NAVY_2)
    add_text(slide, "12", 10.42, 1.62, 1.40, 0.82, 40, RGBColor(0x7F, 0xB0, 0xF2), True, FONT_SERIF, PP_ALIGN.CENTER)
    add_text(slide, "SLIDES", 10.42, 2.52, 1.40, 0.26, 10, WHITE, True, align=PP_ALIGN.CENTER)
    add_text(slide, "814", 10.42, 3.35, 1.40, 0.56, 27, WHITE, True, FONT_SERIF, PP_ALIGN.CENTER)
    add_text(slide, "EXAMES", 10.42, 3.98, 1.40, 0.26, 10, RGBColor(0xAE, 0xC3, 0xE6), True, align=PP_ALIGN.CENTER)
    add_text(slide, "47/47", 10.27, 4.77, 1.70, 0.56, 26, WHITE, True, FONT_SERIF, PP_ALIGN.CENTER)
    add_text(slide, "AVALIAÇÃO", 10.27, 5.38, 1.70, 0.26, 10, RGBColor(0xAE, 0xC3, 0xE6), True, align=PP_ALIGN.CENTER)

    prs.save(OUTPUT)
    print(f"Gerado: {OUTPUT}")
    print(f"Slides: {len(prs.slides)}")


if __name__ == "__main__":
    build()
