// =================================================================
// ESTRUTURA PRINCIPAL (Executa apenas quando o HTML carregar)
// =================================================================
document.addEventListener("DOMContentLoaded", () => {
    
    // --- GERENCIAMENTO DE ABAS DO MENU ---
    const btnMenuVisaoGeral = document.getElementById('btnMenuVisaoGeral');
    const btnMenuChamados = document.getElementById('btnMenuChamados');
    const abaVisaoGeral = document.getElementById('abaVisaoGeral');
    const abaChamados = document.getElementById('abaChamados');

    if (btnMenuVisaoGeral && btnMenuChamados && abaVisaoGeral && abaChamados) {
        
        // Clique na aba "Visão Geral"
        btnMenuVisaoGeral.addEventListener('click', function(e) {
            e.preventDefault();
            abaChamados.classList.add('d-none');
            abaVisaoGeral.classList.remove('d-none');
            
            // Ajusta as cores do menu
            btnMenuChamados.classList.remove('link-secondary', 'fw-bold');
            btnMenuChamados.classList.add('link-body-emphasis');
            btnMenuVisaoGeral.classList.remove('link-body-emphasis');
            btnMenuVisaoGeral.classList.add('link-secondary', 'fw-bold');
        });

        // Clique na aba "Chamados"
        btnMenuChamados.addEventListener('click', function(e) {
            e.preventDefault();
            abaVisaoGeral.classList.add('d-none');
            abaChamados.classList.remove('d-none');
            
            // Ajusta as cores do menu
            btnMenuVisaoGeral.classList.remove('link-secondary', 'fw-bold');
            btnMenuVisaoGeral.classList.add('link-body-emphasis');
            btnMenuChamados.classList.remove('link-body-emphasis');
            btnMenuChamados.classList.add('link-secondary', 'fw-bold');

            // Dispara a busca automática dos chamados salvos no Python
            carregarChamadosDoServidor();
        });
    }

    // --- 1. FLUXO DE AUTENTICAÇÃO REAL (LOGIN / LOGOUT) ---
    const formLogin = document.getElementById('formLoginReal');
    if (formLogin) {
        formLogin.addEventListener('submit', function(event) {
            event.preventDefault(); 

            const telaLogin = document.getElementById('telaLogin');
            const telaSistema = document.getElementById('telaSistema');

            if (telaLogin && telaSistema) {
                telaLogin.classList.add('d-none');
                telaSistema.classList.remove('d-none');
            }
        });
    }

    // --- 2. ENVIO E TRIAGEM AUTOMÁTICA DO CHAMADO (PROTEGIDO) ---
    const formChamado = document.getElementById('formChamado');
    if (formChamado) {
        formChamado.addEventListener('submit', async function(event) {
            event.preventDefault();

            const assunto = document.getElementById('assunto').value;
            const setor = document.getElementById('setor').value;
            const descricao = document.getElementById('descricao').value;

            const divAguardando = document.getElementById('aguardandoChamado');
            const divResultado = document.getElementById('resultadoTriagem');
            const resCategoria = document.getElementById('resCategoria');
            const resPrioridade = document.getElementById('resPrioridade');
            const resEquipe = document.getElementById('resEquipe');
            const jsonLog = document.getElementById('jsonLog');

            try {
                const resposta = await fetch('http://127.0.0.1:5000/api/chamados/triagem', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ assunto, setor, descricao })
                });

                if (!resposta.ok) throw new Error('Erro na resposta do servidor');

                const dados = await resposta.json();

                if (divAguardando) divAguardando.classList.add('d-none');
                if (divResultado) divResultado.classList.remove('d-none');

                if (resCategoria) resCategoria.innerText = dados.ticket.classificacao.categoria;
                if (resEquipe) resEquipe.innerText = dados.ticket.classificacao.equipe_destino;
                
                const prioridade = dados.ticket.classificacao.prioridade;
                if (resPrioridade) {
                    resPrioridade.innerText = prioridade;
                    resPrioridade.className = 'badge fs-6 mt-1'; 
                    if (prioridade === 'ALTA') {
                        resPrioridade.classList.add('bg-danger');
                    } else if (prioridade === 'MÉDIA') {
                        resPrioridade.classList.add('bg-warning', 'text-dark');
                    } else {
                        resPrioridade.classList.add('bg-info', 'text-dark');
                    }
                }

                if (jsonLog) jsonLog.innerText = JSON.stringify(dados, null, 2);

            } catch (erro) {
                console.error('Erro ao conectar com a API:', erro);
                alert('Não foi possível conectar ao servidor SwiftDesk. Certifique-se de que o app.py está rodando!');
            }
        });
    }
});

// =================================================================
// FUNÇÕES GLOBAIS (Podem ficar fora do DOMContentLoaded)
// =================================================================

function fazerLogout() {
    const telaLogin = document.getElementById('telaLogin');
    const telaSistema = document.getElementById('telaSistema');
    const formLogin = document.getElementById('formLoginReal');

    if (formLogin) formLogin.reset();

    if (telaLogin && telaSistema) {
        telaSistema.classList.add('d-none');
        telaLogin.classList.remove('d-none');
    }
}

function alternarModoDev() {
    const caixaJson = document.getElementById('caixaJson');
    const btnDev = document.getElementById('btnDev');
    
    if (caixaJson && btnDev) {
        if (caixaJson.classList.contains('d-none')) {
            caixaJson.classList.remove('d-none');
            btnDev.classList.remove('btn-outline-secondary');
            btnDev.classList.add('btn-secondary'); 
        } else {
            caixaJson.classList.add('d-none');
            btnDev.classList.remove('btn-secondary');
            btnDev.classList.add('btn-outline-secondary');
        }
    }
}

function alternarDarkMode() {
    const body = document.body;
    const switchInput = document.getElementById('switchDarkMode');
    const label = document.getElementById('labelDarkMode');
    const tabela = document.querySelector('.tabela-custom-tema'); // Encontra a tabela
    
    if (body && switchInput && label) {
        if (switchInput.checked) {
            body.classList.add('dark-mode');
            label.innerText = 'Claro';
            label.className = 'form-check-label text-light small ms-2';
            
            // Força a tabela a ficar escura usando o padrão do Bootstrap
            if (tabela) {
                tabela.classList.add('table-dark');
            }
        } else {
            body.classList.remove('dark-mode');
            label.innerText = 'Escuro';
            label.className = 'form-check-label text-secondary small ms-2';
            
            // Remove o modo escuro da tabela
            if (tabela) {
                tabela.classList.remove('table-dark');
            }
        }
    }
}
// FUNÇÃO COMPLETA E CORRIGIDA PARA MUDAR O TEMA JUNTO COM O DARK MODE
async function carregarChamadosDoServidor() {
    const tabelaCorpo = document.getElementById('tabelaChamadosCorpo');
    if (!tabelaCorpo) return;

    try {
        // Faz a requisição GET para a rota do Python
        const resposta = await fetch('http://127.0.0.1:5000/api/chamados');
        if (!resposta.ok) throw new Error('Erro ao buscar lista');

        const chamados = await resposta.json();
        tabelaCorpo.innerHTML = '';

        if (chamados.length === 0) {
            tabelaCorpo.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">Nenhum chamado registrado até o momento.</td></tr>`;
            return;
        }

        // Percorre cada chamado retornado pelo Python
        chamados.forEach(chamado => {
            // Define a cor do badge baseado na prioridade
            let corBadge = 'bg-info text-dark';
            if (chamado.prioridade === 'ALTA') corBadge = 'bg-danger text-white';
            if (chamado.prioridade === 'MÉDIA') corBadge = 'bg-warning text-dark';

            const linha = `
                <tr>
                    <td><code class="fw-bold ID-chamado">#${chamado.id}</code></td>
                    <td class="small text-mutado-custom">${chamado.data_criacao}</td>
                    <td>
                        <strong class="d-block titulo-chamado">${chamado.assunto}</strong>
                        <span class="text-mutado-custom small d-inline-block text-truncate" style="max-width: 250px;">${chamado.descricao}</span>
                    </td>
                    <td><span class="badge bg-light text-dark border">${chamado.setor}</span></td>
                    <td>
                        <span class="d-block fw-semibold pequeno-titulo small">${chamado.categoria}</span>
                        <span class="badge ${corBadge}" style="font-size: 0.7rem;">${chamado.prioridade}</span>
                    </td>
                    <td class="text-primary fw-medium small">${chamado.equipe_destino}</td>
                </tr>
            `;
            tabelaCorpo.innerHTML += linha;
        });

    } catch (erro) {
        console.error('Erro ao listar chamados:', erro);
        tabelaCorpo.innerHTML = `<tr><td colspan="6" class="text-center text-danger py-4">Falha ao conectar com o servidor para atualizar a lista.</td></tr>`;
    }
}