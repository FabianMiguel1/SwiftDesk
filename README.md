# SwiftDesk 🚀 - Central de Triagem Inteligente de TI

O **SwiftDesk** é uma solução corporativa de alta performance desenvolvida para otimizar a eficiência operacional e a automação de processos no suporte interno. Através da integração de Inteligência Artificial com Processamento de Linguagem Natural (PLN), o sistema realiza a triagem, categorização e distribuição de chamados técnicos de forma instantânea, reduzindo custos e eliminando falhas humanas na distribuição de tickets.

---

## 🎯 Benefícios para a Organização

* **Redução de SLA:** Triagem automática e despacho correto do chamado para as equipes de destino em menos de 1 segundo.
* **Eliminação do Retrabalho:** Direcionamento assertivo baseado no conteúdo do chamado, minimizando transferências incorretas entre setores.
* **Auditoria de Dados:** Painel dinâmico com exibição de logs em formato JSON em tempo real para governança e acompanhamento de métricas.
* **Experiência do Usuário (UX):** Interface moderna e responsiva com suporte a temas dinâmicos (Light e Dark Mode).

---

## 🛠️ Tecnologias Utilizadas

* **Backend:** Python e Microframework Flask (Construção da API RESTful).
* **Frontend:** HTML5, CSS3 Avançado e Bootstrap 5.3 (Interface responsiva e controle de temas).
* **Automação:** Processamento de Linguagem Natural (PLN) para análise textual de dados.

---

## 💻 Como Executar o Projeto Localmente

### Pré-requisitos
* Python 3.x instalado.
* Navegador moderno (Chrome, Firefox, Edge).

### Passo a Passo

1. **Clonar o repositório:**
   ```bash
   git clone [https://github.com/seu-usuario/swiftdesk.git](https://github.com/seu-usuario/swiftdesk.git)
   cd swiftdesk

   # Crie um ambiente virtual (opcional, mas recomendado)
python -m venv venv
source venv/bin/activate  # No Windows use: venv\Scripts\activate

# Instale as dependências (certifique-se de ter o Flask instalado)
pip install flask flask-cors

niciar o Servidor:

Bash
python app.py