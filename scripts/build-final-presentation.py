"""Gera a apresentação final visual do projeto HC-UFPE e uma prévia em mosaico."""

from pathlib import Path
import shutil

from PIL import Image, ImageDraw, ImageFont
from pptx import Presentation
from pptx.util import Inches


ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
OUTPUT = DOCS / "Apresentacao_Final_HC-UFPE.pptx"
PREVIEW = DOCS / "Apresentacao_Final_preview.png"
RENDER_DIR = ROOT / "tmp" / "presentation-final"
W, H = 1920, 1080

NAVY, NAVY_2, INK = "#071B33", "#0D2A4D", "#102A43"
BLUE, CYAN, SKY = "#2563EB", "#22C7E8", "#E8F2FF"
PALE, WHITE, MUTED, LINE = "#F5F8FC", "#FFFFFF", "#66788F", "#D9E4F0"
MINT, GREEN = "#DFF7EE", "#12805C"
CREAM, AMBER = "#FFF7E8", "#A76100"
CORAL, ROSE = "#F05D67", "#FDECEE"


def font_path(*names):
    roots = [Path("C:/Windows/Fonts"), Path("/usr/share/fonts/truetype/dejavu")]
    for root in roots:
        for name in names:
            path = root / name
            if path.exists():
                return str(path)
    raise FileNotFoundError(f"Fonte não encontrada: {names}")


SANS = font_path("segoeui.ttf", "DejaVuSans.ttf")
SANS_BOLD = font_path("segoeuib.ttf", "DejaVuSans-Bold.ttf")
SERIF = font_path("georgia.ttf", "DejaVuSerif.ttf")
SERIF_BOLD = font_path("georgiab.ttf", "DejaVuSerif-Bold.ttf")


def f(size, bold=False, serif=False):
    path = SERIF_BOLD if serif and bold else SERIF if serif else SANS_BOLD if bold else SANS
    return ImageFont.truetype(path, size)


def canvas(color=PALE):
    return Image.new("RGB", (W, H), color)


def rounded(draw, box, radius=28, fill=WHITE, outline=None, width=2):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def wrap(draw, value, font, max_width):
    lines = []
    for paragraph in value.split("\n"):
        if not paragraph:
            lines.append("")
            continue
        words = paragraph.split()
        current = words[0]
        for word in words[1:]:
            candidate = f"{current} {word}"
            if draw.textbbox((0, 0), candidate, font=font)[2] <= max_width:
                current = candidate
            else:
                lines.append(current)
                current = word
        lines.append(current)
    return lines


def text(draw, xy, value, size, color=INK, bold=False, serif=False,
         max_width=None, line_gap=1.18, anchor=None, align="left"):
    font = f(size, bold, serif)
    if max_width:
        value = "\n".join(wrap(draw, value, font, max_width))
    draw.multiline_text(xy, value, font=font, fill=color, spacing=int(size * (line_gap - 1)),
                        anchor=anchor, align=align)


def pill(draw, box, label, fg=BLUE, bg=SKY, size=20):
    rounded(draw, box, radius=(box[3] - box[1]) // 2, fill=bg)
    text(draw, ((box[0] + box[2]) // 2, (box[1] + box[3]) // 2), label, size,
         fg, True, anchor="mm")


def header(draw, number, section, dark=False):
    text(draw, (88, 54), f"●  {section.upper()}", 19, CYAN if dark else BLUE, True)
    text(draw, (1834, 54), f"{number:02d} / 10", 18,
         "#A8BED8" if dark else MUTED, True, anchor="ra")


def footer(draw, source, dark=False):
    color = "#89A3C0" if dark else MUTED
    draw.line((88, 1016, 1832, 1016), fill="#23415F" if dark else LINE, width=2)
    text(draw, (88, 1034), "HC-UFPE · Assistente de Exames de Imagem", 15, color)
    text(draw, (1832, 1034), source, 15, color, anchor="ra")


def card(draw, box, title_value, body, accent=BLUE, bg=WHITE, title_size=24, body_size=20):
    rounded(draw, box, 26, bg, LINE, 2)
    draw.rounded_rectangle((box[0], box[1], box[0] + 10, box[3]), radius=8, fill=accent)
    text(draw, (box[0] + 34, box[1] + 25), title_value, title_size, INK, True,
         max_width=box[2] - box[0] - 66)
    if body:
        text(draw, (box[0] + 34, box[1] + 72), body, body_size, MUTED,
             max_width=box[2] - box[0] - 66, line_gap=1.24)


def metric(draw, box, value, label, color=BLUE, note=None):
    rounded(draw, box, 28, WHITE, LINE, 2)
    text(draw, (box[0] + 28, box[1] + 22), value, 54, color, True, True)
    text(draw, (box[0] + 30, box[1] + 91), label.upper(), 18, MUTED, True)
    if note:
        text(draw, (box[0] + 30, box[1] + 127), note, 16, MUTED,
             max_width=box[2] - box[0] - 58)


def title(draw, value, subtitle=None, dark=False, y=125):
    text(draw, (88, y), value, 48, WHITE if dark else NAVY, True, True,
         max_width=1640, line_gap=1.05)
    if subtitle:
        subtitle_y = y + 72 + value.count("\n") * 58
        text(draw, (88, subtitle_y), subtitle, 23, "#B7CBE2" if dark else MUTED,
             max_width=1640)


def save_slide(img, index):
    path = RENDER_DIR / f"slide-{index:02d}.png"
    img.save(path, quality=96)
    return path


def slide_cover():
    img = canvas(NAVY); d = ImageDraw.Draw(img)
    d.ellipse((1370, -250, 2170, 550), fill=BLUE)
    d.ellipse((1520, 560, 2010, 1050), fill=NAVY_2, outline="#1B4875", width=3)
    d.ellipse((1615, 655, 1915, 955), outline=CYAN, width=8)
    text(d, (92, 68), "◆  HC-UFPE · DIAGNÓSTICO POR IMAGEM", 20, "#A8BED8", True)
    pill(d, (92, 158, 430, 210), "TÓPICOS AVANÇADOS 4", WHITE, BLUE, 18)
    text(d, (92, 295), "Entrega e\ncontinuidade", 76, WHITE, True, True, line_gap=0.98)
    text(d, (96, 500), "Assistente conversacional de exames de imagem", 30, CYAN, True)
    text(d, (96, 568), "O que foi construído, como foi validado e o que permanece\naberto para a UDI e para os responsáveis institucionais.", 25, "#C8D8E9", line_gap=1.28)
    d.line((96, 815, 1240, 815), fill="#31506F", width=2)
    text(d, (96, 850), "VERSÃO", 16, "#8FA9C4", True)
    text(d, (96, 884), "entrega-2026-11-30 · commit 1f9e9b9", 21, WHITE, True)
    text(d, (650, 850), "ESCOPO", 16, "#8FA9C4", True)
    text(d, (650, 884), "produto · dados · testes · documentação", 21, WHITE, True)
    text(d, (1765, 800), "12", 72, WHITE, True, True, anchor="mm")
    text(d, (1765, 875), "SLIDES", 17, "#9BB4CE", True, anchor="mm")
    return img


def slide_problem():
    img = canvas(CREAM); d = ImageDraw.Draw(img)
    header(d, 1, "Contexto")
    title(d, "A informação existe.\nO caminho até ela falha.",
          "Preparo, jejum, contraste e marcação estavam espalhados entre planilhas, documentos e folhas físicas.")
    steps = [("01", "Solicitação", "Médico registra no AGHU"),
             ("02", "Marcação", "Fluxos variam por exame"),
             ("03", "Orientação", "Informação chega incompleta"),
             ("04", "Impacto", "Remarcação e vaga perdida")]
    for i, (n, name, body) in enumerate(steps):
        x = 92 + i * 448; color = CORAL if i == 3 else BLUE
        d.ellipse((x, 452, x + 76, 528), fill=color)
        text(d, (x + 38, 490), n, 22, WHITE, True, anchor="mm")
        text(d, (x, 560), name, 25, NAVY, True)
        text(d, (x, 607), body, 19, MUTED, max_width=330)
        if i < 3:
            d.line((x + 88, 490, x + 420, 490), fill="#CAD8E8", width=5)
            d.polygon([(x + 420, 490), (x + 402, 478), (x + 402, 502)], fill="#CAD8E8")
    rounded(d, (92, 760, 1828, 930), 30, WHITE)
    text(d, (132, 802), "NECESSIDADE", 17, BLUE, True)
    text(d, (132, 840), "Centralizar sem inventar.", 34, NAVY, True, True)
    text(d, (650, 822), "Uma resposta segura precisa mostrar a orientação, a fonte\ne a incerteza quando a validação ainda não existe.", 23, MUTED, line_gap=1.25)
    footer(d, "docs/checkpoints.md")
    return img


def slide_solution():
    img = canvas(PALE); d = ImageDraw.Draw(img)
    header(d, 2, "Solução")
    title(d, "Uma base. Três perspectivas.",
          "O mesmo conteúdo é apresentado de acordo com quem pergunta — sem transformar perfil em autenticação.")
    pill(d, (92, 276, 270, 328), "PACIENTE", BLUE, SKY, 18)
    pill(d, (286, 276, 506, 328), "PROFISSIONAL", GREEN, MINT, 18)
    pill(d, (522, 276, 750, 328), "RESPONSÁVEIS", AMBER, CREAM, 18)
    text(d, (92, 385), "Pergunta natural ou\nseleção guiada", 38, NAVY, True, True, line_gap=1.02)
    text(d, (92, 510), "A aplicação localiza o exame, explicita variantes e entrega somente o que está cadastrado — com fonte e aviso de pendência.", 23, MUTED, max_width=650, line_gap=1.28)
    for i, item in enumerate(["linguagem adequada ao perfil", "fallback determinístico", "incerteza declarada"]):
        y = 690 + i * 54
        d.ellipse((96, y + 4, 118, y + 26), fill=GREEN)
        text(d, (107, y + 15), "✓", 15, WHITE, True, anchor="mm")
        text(d, (136, y), item, 21, INK, True)
    rounded(d, (900, 235, 1755, 932), 38, WHITE, "#C9D8E8", 3)
    rounded(d, (930, 268, 1725, 338), 18, NAVY)
    d.ellipse((962, 291, 982, 311), fill=CYAN)
    text(d, (1002, 286), "Assistente UDI · HC-UFPE", 20, WHITE, True)
    pill(d, (1462, 281, 1688, 325), "Paciente", BLUE, SKY, 16)
    rounded(d, (1190, 386, 1685, 480), 25, BLUE)
    text(d, (1225, 414), "Preciso de jejum para\nressonância com contraste?", 20, WHITE, max_width=420)
    rounded(d, (970, 520, 1615, 712), 25, SKY)
    text(d, (1005, 548), "O jejum desse exame ainda não foi\nreconciliado. Confirme com o setor.", 21, NAVY, True, max_width=560)
    text(d, (1005, 640), "Fonte · cadastro herdado · validação pendente", 16, BLUE, True)
    rounded(d, (970, 755, 1685, 862), 20, WHITE, LINE, 2)
    text(d, (1005, 788), "Digite sua pergunta...", 18, MUTED)
    d.ellipse((1618, 776, 1666, 824), fill=BLUE)
    text(d, (1642, 799), "↑", 20, WHITE, True, anchor="mm")
    footer(d, "docs/requisitos.md")
    return img


def slide_architecture():
    img = canvas(NAVY); d = ImageDraw.Draw(img)
    header(d, 3, "Arquitetura", True)
    title(d, "Determinístico primeiro.", "O modelo interpreta a pergunta; a orientação final vem dos dados locais.", True)
    boxes = [(92, "01", "INTERFACE", "chat · picker\nperfis · histórico", BLUE),
             (460, "02", "API", "validação · políticas\nproteção da chave", CYAN),
             (828, "03", "COMPOSITOR", "catálogo · regras\nitens · conflitos", GREEN),
             (1196, "04", "RESPOSTA", "texto + fontes\navisos + estado", BLUE)]
    for i, (x, n, name, body, accent) in enumerate(boxes):
        rounded(d, (x, 330, x + 298, 520), 26, NAVY_2, "#244869", 2)
        text(d, (x + 26, 352), n, 18, accent, True)
        text(d, (x + 26, 392), name, 23, WHITE, True)
        text(d, (x + 26, 438), body, 19, "#AFC5DB", line_gap=1.25)
        if i < 3:
            d.line((x + 312, 425, x + 352, 425), fill="#557696", width=4)
            d.polygon([(x + 352, 425), (x + 337, 415), (x + 337, 435)], fill="#557696")
    rounded(d, (1560, 330, 1828, 520), 26, "#12385C", CYAN, 2)
    text(d, (1586, 352), "GROQ", 23, CYAN, True)
    text(d, (1586, 398), "opcional", 18, "#AFC5DB", True)
    text(d, (1586, 438), "extrai campos\nnão redige", 19, WHITE, line_gap=1.2)
    d.line((609, 560, 609, 650), fill="#557696", width=4)
    d.polygon([(609, 650), (598, 634), (620, 634)], fill="#557696")
    rounded(d, (275, 665, 1375, 830), 28, "#0B2340", "#244869", 2)
    text(d, (310, 695), "DADOS VERSIONADOS", 21, CYAN, True)
    text(d, (310, 745), "814 exames  ·  75 itens  ·  fontes  ·  conflitos  ·  estados", 27, WHITE, True)
    text(d, (310, 790), "Sem embeddings, índice vetorial ou banco de conversas.", 18, "#AFC5DB")
    rounded(d, (1440, 665, 1828, 830), 28, "#221F36", "#4D4968", 2)
    text(d, (1475, 695), "DECISÃO D-008", 18, "#F2B8BE", True)
    text(d, (1475, 742), "Claude removido", 25, WHITE, True)
    text(d, (1475, 785), "Groq é o único modelo", 18, "#BFBBD4")
    footer(d, "docs/arquitetura-atual-e-dados-de-conversa.md", True)
    return img


def slide_data():
    img = canvas(WHITE); d = ImageDraw.Draw(img)
    header(d, 4, "Dados")
    title(d, "A resposta passou a ter origem.", "Texto livre virou item atômico; conflito virou estado explícito — não uma escolha silenciosa.")
    metric(d, (92, 300, 480, 500), "814", "exames", BLUE, "catálogo único")
    metric(d, (515, 300, 903, 500), "75", "itens", GREEN, "preparos padronizados")
    metric(d, (938, 300, 1326, 500), "9", "decisões", NAVY, "motivo + efeito medido")
    metric(d, (1361, 300, 1828, 500), "1", "fonte de resposta", AMBER, "orientacoes-preparo.json")
    rounded(d, (92, 560, 1150, 910), 30, PALE, LINE, 2)
    text(d, (130, 595), "UM ITEM REGISTRA", 18, BLUE, True)
    fields = ["tipo", "público", "condição", "prazo", "medicamento", "fonte", "trecho", "estado"]
    for i, field in enumerate(fields):
        col, row = i % 4, i // 4; x, y = 130 + col * 240, 660 + row * 88
        pill(d, (x, y, x + 205, y + 54), field.upper(), NAVY, SKY, 16)
    text(d, (130, 845), "O mesmo item alimenta resposta, checklist e verificação automática.", 19, MUTED)
    rounded(d, (1205, 560, 1828, 910), 30, CREAM, "#F0D7AB", 2)
    text(d, (1245, 598), "CONFLITO PRESERVADO", 18, AMBER, True)
    text(d, (1245, 650), "“Qual vale?”", 40, NAVY, True, True)
    text(d, (1245, 725), "As versões aparecem lado a lado.\nA decisão fica com a UDI.", 23, MUTED, line_gap=1.25)
    pill(d, (1245, 830, 1630, 882), "VALIDAÇÃO PENDENTE", AMBER, "#FFE9BD", 17)
    footer(d, "docs/padrao-dados.md · docs/decisoes.md")
    return img


def slide_delivery():
    img = canvas(PALE); d = ImageDraw.Draw(img)
    header(d, 5, "Entregas")
    title(d, "Mais que um chatbot.", "O resultado final combina experiência, regras, dados, evidências e documentação de continuidade.")
    items = [("01", "EXPERIÊNCIA", "picker guiado\nchat responsivo", BLUE, SKY),
             ("02", "DOIS PERFIS", "paciente\nprofissional", GREEN, MINT),
             ("03", "CONTEXTO", "continuidade\nentre mensagens", CYAN, "#E4FAFE"),
             ("04", "CHECKLIST", "fluxo do\ninternado", AMBER, CREAM),
             ("05", "CONFIABILIDADE", "fallback +\nfontes", NAVY, "#E9EEF5"),
             ("06", "CONTINUIDADE", "testes + docs\n+ decisões", CORAL, ROSE)]
    for i, (n, name, body, accent, bg) in enumerate(items):
        col, row = i % 3, i // 3; x1, y1 = 92 + col * 578, 310 + row * 260
        rounded(d, (x1, y1, x1 + 530, y1 + 220), 28, bg)
        text(d, (x1 + 30, y1 + 24), n, 20, accent, True)
        text(d, (x1 + 30, y1 + 68), name, 21, NAVY, True)
        text(d, (x1 + 30, y1 + 118), body, 24, INK, True, True, line_gap=1.08)
        d.ellipse((x1 + 432, y1 + 34, x1 + 488, y1 + 90), fill=accent)
        text(d, (x1 + 460, y1 + 61), "✓", 22, WHITE, True, anchor="mm")
    rounded(d, (92, 856, 1828, 930), 22, NAVY)
    text(d, (960, 893), "Entrega técnica não é homologação clínica.", 23, WHITE, True, anchor="mm")
    footer(d, "docs/entrega-e-continuidade.md")
    return img


def slide_evidence():
    img = canvas(NAVY); d = ImageDraw.Draw(img)
    header(d, 6, "Evidências", True)
    title(d, "Resultados medidos.\nLimites declarados.", "Testes verificam o comportamento contra o cadastro — não a validade clínica do cadastro.", True)
    rounded(d, (92, 365, 730, 865), 34, BLUE)
    text(d, (140, 410), "47/47", 112, WHITE, True, True)
    text(d, (145, 555), "PERGUNTAS APROVADAS", 22, "#DCEBFF", True)
    text(d, (145, 610), "3 rodadas publicadas", 28, WHITE, True)
    d.line((145, 700, 680, 700), fill="#75A3F5", width=2)
    text(d, (145, 740), "Modelo real + regras\nversionadas", 24, "#DCEBFF", line_gap=1.22)
    metric(d, (790, 365, 1260, 590), "35", "PRs integrados", CYAN, "histórico técnico preservado")
    metric(d, (1300, 365, 1828, 590), "25/44", "subtarefas", GREEN, "19 abertas no Linear")
    rounded(d, (790, 635, 1828, 865), 28, "#102D4C", "#294A6C", 2)
    text(d, (830, 670), "O QUE A CONFERÊNCIA COBRE", 18, CYAN, True)
    text(d, (830, 716), "doses · marcas · itens obrigatórios · conflitos · fontes\njejum · restrições · comportamento por perfil", 23, WHITE, line_gap=1.26)
    pill(d, (830, 805, 1210, 855), "0 FALHAS DE CONFORMIDADE", GREEN, "#D9F5EA", 16)
    footer(d, "evaluation/ · docs/conferencia-respostas.md", True)
    return img


def slide_decisions():
    img = canvas(WHITE); d = ImageDraw.Draw(img)
    header(d, 7, "Histórico técnico")
    title(d, "Decidir, medir, registrar.", "Nove decisões documentam alternativas, motivos e o efeito observado no sistema.")
    d.line((230, 360, 1690, 360), fill=LINE, width=8)
    events = [(230, "D-001", "MEDICAMENTOS", "Paciente sem dose;\nprofissional com fonte."),
              (710, "D-004–007", "MIGRAÇÃO", "Modalidades passam\nà fonte única."),
              (1190, "D-008", "ARQUITETURA", "Claude removido;\nGroq só interpreta."),
              (1690, "D-009", "RESTRIÇÕES", "Fatos também viram\nitens padronizados.")]
    for i, (x, code, name, body) in enumerate(events):
        accent = [BLUE, GREEN, AMBER, CORAL][i]
        d.ellipse((x - 26, 334, x + 26, 386), fill=accent)
        text(d, (x, 360), str(i + 1), 18, WHITE, True, anchor="mm")
        pill(d, (x - 90, 420, x + 90, 470), code, accent,
             SKY if i == 0 else MINT if i == 1 else CREAM if i == 2 else ROSE, 16)
        text(d, (x, 510), name, 20, NAVY, True, anchor="ma")
        text(d, (x, 558), body, 21, MUTED, anchor="ma", align="center", line_gap=1.2)
    rounded(d, (92, 800, 1828, 920), 26, PALE)
    text(d, (130, 832), "PRINCÍPIO CONSTANTE", 17, BLUE, True)
    text(d, (420, 828), "preservar evidência  ·  declarar incerteza  ·  comparar antes/depois", 28, NAVY, True)
    footer(d, "docs/decisoes.md")
    return img


def slide_open():
    img = canvas(CREAM); d = ImageDraw.Draw(img)
    header(d, 8, "Decisões abertas")
    text(d, (92, 135), "Não houve reunião final.", 58, NAVY, True, True)
    text(d, (92, 225), "Logo, não houve homologação.", 32, CORAL, True)
    text(d, (92, 292), "A equipe documentou perguntas e alternativas, mas não decidiu em nome da UDI.", 23, MUTED, max_width=1500)
    topics = [("Conteúdo clínico", "preparos · medicamentos · doses"),
              ("Documentos", "versões vigentes · conflitos"),
              ("Fluxo institucional", "internado · responsáveis"),
              ("Golden truth", "casos · respostas · referências"),
              ("Privacidade", "retenção · acesso · exclusão"),
              ("Disponibilização", "quem pode usar · em qual contexto")]
    for i, (name, body) in enumerate(topics):
        col, row = i % 3, i // 3; x, y = 92 + col * 578, 430 + row * 220
        rounded(d, (x, y, x + 530, y + 178), 26, WHITE, "#F0D7AB", 2)
        text(d, (x + 30, y + 28), name, 23, NAVY, True)
        text(d, (x + 30, y + 79), body, 19, MUTED, max_width=455)
        pill(d, (x + 30, y + 124, x + 240, y + 162), "PENDENTE", AMBER, "#FFE9BD", 14)
    rounded(d, (92, 890, 1828, 958), 20, AMBER)
    text(d, (960, 924), "PENDÊNCIA EXTERNA  ≠  FALHA TÉCNICA", 22, WHITE, True, anchor="mm")
    footer(d, "docs/requisitos.md · Linear")
    return img


def slide_limits():
    img = canvas(PALE); d = ImageDraw.Draw(img)
    header(d, 9, "Limites")
    title(d, "O que ainda impede chamar de “pronto”.", "Separar pendência técnica de decisão institucional evita promessas incorretas.")
    card(d, (92, 300, 930, 875), "TÉCNICO", "", BLUE, WHITE, 25, 21)
    card(d, (990, 300, 1828, 875), "EXTERNO / INSTITUCIONAL", "", AMBER, WHITE, 25, 21)
    left = ["CI automatizada por PR", "guardrails e testes de interface", "instrumentação com privacidade", "avaliação humana e conjunto cego"]
    right = ["fontes e conflitos aprovados", "fluxo do internado validado", "política de histórico e terceiros", "autorização de uso do protótipo"]
    for i, item in enumerate(left):
        y = 410 + i * 100
        d.ellipse((136, y + 3, 164, y + 31), fill=BLUE)
        text(d, (150, y + 17), str(i + 1), 15, WHITE, True, anchor="mm")
        text(d, (188, y), item, 22, INK, True, max_width=650)
    for i, item in enumerate(right):
        y = 410 + i * 100
        d.ellipse((1034, y + 3, 1062, y + 31), fill=AMBER)
        text(d, (1048, y + 17), str(i + 1), 15, WHITE, True, anchor="mm")
        text(d, (1086, y), item, 22, INK, True, max_width=650)
    pill(d, (92, 905, 650, 955), "WINDOWS: CRLF/LF DOCUMENTADO", MUTED, "#E9EEF5", 15)
    text(d, (690, 913), "239 testes passam; 3 comparações de Markdown são sensíveis à quebra de linha.", 18, MUTED)
    footer(d, "docs/entrega-e-continuidade.md")
    return img


def slide_roadmap():
    img = canvas(WHITE); d = ImageDraw.Draw(img)
    header(d, 10, "Continuidade")
    title(d, "Validar antes de expandir.", "A próxima equipe já tem o caminho, as evidências e as perguntas que precisam de resposta.")
    steps = [("1", "REUNIR", "conflitos e perguntas\ncom a UDI", BLUE),
             ("2", "REGISTRAR", "responsável · data\n· evidência", CYAN),
             ("3", "ATUALIZAR", "dados sem apagar\no histórico", GREEN),
             ("4", "VALIDAR", "automação +\nrevisão humana", AMBER),
             ("5", "PUBLICAR", "nova versão\nidentificável", CORAL)]
    for i, (n, name, body, accent) in enumerate(steps):
        x = 92 + i * 350
        d.ellipse((x + 93, 325, x + 177, 409), fill=accent)
        text(d, (x + 135, 367), n, 25, WHITE, True, anchor="mm")
        if i < 4:
            d.line((x + 190, 367, x + 330, 367), fill=LINE, width=5)
            d.polygon([(x + 330, 367), (x + 314, 356), (x + 314, 378)], fill=LINE)
        text(d, (x + 135, 465), name, 20, NAVY, True, anchor="ma")
        text(d, (x + 135, 515), body, 20, MUTED, anchor="ma", align="center", line_gap=1.23)
    rounded(d, (92, 735, 1828, 920), 32, NAVY)
    text(d, (132, 775), "PRÓXIMO AVANÇO", 17, CYAN, True)
    text(d, (132, 820), "menos funcionalidades novas, mais validação e governança.", 37, WHITE, True, True)
    pill(d, (1450, 800, 1768, 860), "docs/README.md", NAVY, WHITE, 17)
    footer(d, "docs/entrega-e-continuidade.md")
    return img


def slide_closing():
    img = canvas(NAVY); d = ImageDraw.Draw(img)
    d.ellipse((-280, 680, 350, 1310), fill=BLUE)
    d.ellipse((1420, -250, 2130, 460), fill=NAVY_2, outline=CYAN, width=7)
    text(d, (92, 68), "●  ENCERRAMENTO", 20, CYAN, True)
    text(d, (92, 245), "Produto entregue.\nDecisões preservadas.\nContinuidade preparada.", 58, WHITE, True, True, line_gap=1.08)
    text(d, (96, 535), "O projeto termina com limites claros — e começa a próxima etapa com contexto suficiente para avançar com segurança.", 25, "#C8D8E9", max_width=1150, line_gap=1.25)
    d.line((96, 785, 1180, 785), fill="#31506F", width=2)
    text(d, (96, 825), "DOCUMENTAÇÃO", 16, "#8FA9C4", True)
    text(d, (96, 862), "docs/README.md", 22, WHITE, True)
    text(d, (480, 825), "VERSÃO", 16, "#8FA9C4", True)
    text(d, (480, 862), "entrega-2026-11-30", 22, WHITE, True)
    rounded(d, (1390, 560, 1818, 878), 30, "#102F52", "#244A70", 2)
    text(d, (1604, 625), "47/47", 54, WHITE, True, True, anchor="mm")
    text(d, (1604, 690), "AVALIAÇÃO", 16, "#9BB4CE", True, anchor="mm")
    text(d, (1604, 770), "814", 46, CYAN, True, True, anchor="mm")
    text(d, (1604, 825), "EXAMES", 16, "#9BB4CE", True, anchor="mm")
    return img


def make_preview(paths):
    tw, th, gap = 448, 252, 24
    sheet = Image.new("RGB", (4 * tw + 5 * gap, 3 * th + 4 * gap), "#D7DEE8")
    for i, path in enumerate(paths):
        image = Image.open(path).resize((tw, th), Image.Resampling.LANCZOS)
        x = gap + (i % 4) * (tw + gap); y = gap + (i // 4) * (th + gap)
        sheet.paste(image, (x, y))
    sheet.save(PREVIEW)


def make_pptx(paths):
    prs = Presentation(); prs.slide_width = Inches(13.333333); prs.slide_height = Inches(7.5)
    for path in paths:
        slide = prs.slides.add_slide(prs.slide_layouts[6])
        slide.shapes.add_picture(str(path), 0, 0, width=prs.slide_width, height=prs.slide_height)
    prs.save(OUTPUT)


def build():
    if RENDER_DIR.exists():
        shutil.rmtree(RENDER_DIR)
    RENDER_DIR.mkdir(parents=True)
    slides = [slide_cover(), slide_problem(), slide_solution(), slide_architecture(),
              slide_data(), slide_delivery(), slide_evidence(), slide_decisions(),
              slide_open(), slide_limits(), slide_roadmap(), slide_closing()]
    paths = [save_slide(image, index) for index, image in enumerate(slides, 1)]
    make_preview(paths); make_pptx(paths)
    shutil.rmtree(RENDER_DIR)
    print(f"Gerado: {OUTPUT}"); print(f"Prévia: {PREVIEW}"); print(f"Slides: {len(paths)}")


if __name__ == "__main__":
    build()
