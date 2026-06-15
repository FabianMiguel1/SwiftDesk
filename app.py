import uuid  # Biblioteca nativa para gerar IDs únicos indestrutíveis
from datetime import datetime
from flask import Flask, jsonify, request
from flask_cors import CORS

# Inicializa o servidor Flask
app = Flask(__name__)

# Ativa o CORS para permitir que o seu site (HTML) consiga conversar com a API
CORS(app)

# Nosso "Banco de Dados" temporário, super simples e direto na memória (Array)
banco_chamados = []

# Banco de dados de palavras-chave EXPANDIDO para a triagem automática
REGRAS_TRIAGEM = {
    "Segurança e Acesso": {
        "palavras": [
            "senha",
            "login",
            "bloqueado",
            "acesso",
            "token",
            "autenticacao",
            "usuario",
            "permissao",
        ],
        "prioridade": "ALTA",
        "equipe": "Infraestrutura / Segurança da Informação",
    },
    "Redes e Conectividade": {
        "palavras": [
            "internet",
            "wi-fi",
            "wifi",
            "vpn",
            "vpen",
            "lento",
            "cabo",
            "rede",
            "caindo",
            "queda",
        ],
        "prioridade": "ALTA",
        "equipe": "Telecom / Redes",
    },
    "Hardware e Periféricos": {
        "palavras": [
            "impressora",
            "mouse",
            "teclado",
            "monitor",
            "tela",
            "notebook",
            "computador",
            "quebrou",
            "nao liga",
            "carregador",
        ],
        "prioridade": "MÉDIA",
        "equipe": "Suporte Local / Field Service",
    },
    "Sistemas e ERP": {
        "palavras": [
            "sap",
            "totvs",
            "crm",
            "sistema",
            "erro de criacao",
            "relatorio",
            "bug",
            "travando",
            "banco de dados",
        ],
        "prioridade": "MÉDIA",
        "equipe": "Sistemas Corporativos / Dev-Ops",
    },
    "Sistemas de RH e DP": {
        "palavras": [
            "ponto",
            "folha",
            "beneficio",
            "ferias",
            "contratacao",
            "admissao",
            "holerite",
        ],
        "prioridade": "BAIXA",
        "equipe": "Suporte Apps RH / Gente e Gestão",
    },
    "Telefonia e Comunicação": {
        "palavras": [
            "ramal",
            "telefone",
            "teams",
            "outlook",
            "email",
            "e-mail",
            "headset",
            "ligacao",
        ],
        "prioridade": "BAIXA",
        "equipe": "Comunicações Unificadas",
    },
}


# Função lógica que varre o texto do chamado atrás das palavras-chave
def triar_chamado(descricao):
    descricao_minuscula = descricao.lower()

    # Configuração padrão caso nenhuma palavra-chave mude as variáveis
    categoria_final = "Não Categorizado"
    prioridade_final = "BAIXA"
    equipe_final = "Triagem Manual (Nível 1)"

    # Procura as correspondências
    for categoria, dados in REGRAS_TRIAGEM.items():
        for palavra in dados["palavras"]:
            if palavra in descricao_minuscula:
                categoria_final = categoria
                prioridade_final = dados["prioridade"]
                equipe_final = dados["equipe"]
                break  # Encontrou, para o loop interno da categoria

    return categoria_final, prioridade_final, equipe_final


# 1. ROTA DE CRIAÇÃO: Recebe o formulário, tria, gera ID único e guarda na memória
@app.route("/api/chamados/triagem", methods=["POST"])
def receber_chamado():
    dados_recebidos = request.get_json()

    # Validação simples para garantir que a descrição foi enviada
    if not dados_recebidos or "descricao" not in dados_recebidos:
        return (
            jsonify(
                {
                    "status": "erro",
                    "mensagem": "O campo 'descricao' é obrigatório.",
                }
            ),
            400,
        )

    assunto = dados_recebidos.get("assunto", "Sem assunto")
    setor = dados_recebidos.get("setor", "Não informado")
    descricao = dados_recebidos["descricao"]

    # Executa a triagem inteligente
    categoria, prioridade, equipe = triar_chamado(descricao)

    # Gera um ID único curto de 8 caracteres (Ex: a1b2c3d4)
    id_unico = str(uuid.uuid4())[:8]
    data_formatada = datetime.now().strftime("%d/%m/%Y %H:%M:%S")

    # Monta a estrutura interna do chamado com ID Único para o nosso mini banco de dados
    chamado_salvar = {
        "id": id_unico,
        "data_criacao": data_formatada,
        "assunto": assunto,
        "setor": setor,
        "descricao": descricao,
        "categoria": categoria,
        "prioridade": prioridade,
        "equipe_destino": equipe,
    }

    # Salva na nossa lista na memória do servidor
    banco_chamados.append(chamado_salvar)

    # Monta a estrutura exata do Ticket criado que o seu front-end já lê hoje
 # Monta a estrutura exata do Ticket criado que o seu front-end já lê hoje
    ticket_criado = {
        "status": "sucesso",
        "ticket": {
            "id": id_unico,
            "data_criacao": data_formatada,
            "dados_usuario": {"assunto": assunto, "setor": setor},
            "classificacao": {
                "categoria": categoria,
                "prioridade": prioridade,  
                "equipe_destino": equipe,
            },
        },
    }

    return jsonify(ticket_criado), 200


# 2. ROTA DE LISTAGEM: Devolve todos os chamados salvos com seus IDs únicos
@app.route("/api/chamados", methods=["GET"])
def listar_chamados():
    return jsonify(banco_chamados), 200


if __name__ == "__main__":
    # Inicializa o servidor na porta 5000 em modo de desenvolvimento (debug)
    app.run(debug=True, port=5000)