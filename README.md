# Extensão Chrome — Preenchedor de Aulas SIPAE

## Instalação

1. Extraia o ZIP.
2. Abra o Google Chrome normalmente.
3. Acesse:
   `chrome://extensions`
4. Ative **Modo do desenvolvedor**.
5. Clique em **Carregar sem compactação**.
6. Escolha a pasta `extensao_sipae`.

## Uso

1. Entre no SIPAE normalmente.
2. Faça a verificação de humano e o login.
3. Vá até a tela da turma onde aparece **ADICIONAR AULA**.
4. Clique no ícone da extensão.
5. Importe o arquivo `aulas.json`.
6. Clique em **Preencher próxima aula**.
7. Confira todos os campos.
8. Cadastre manualmente no SIPAE.
9. Abra novamente a extensão e preencha a próxima.

A extensão não salva sua senha e não faz login.

## Caso algum campo não seja localizado

Clique em **Copiar diagnóstico da página** e envie o texto copiado.
Com esse diagnóstico é possível ajustar os seletores aos campos reais do SIPAE.


## Correção da versão 1.1

Esta versão corrige um erro em que o localizador de campos reutilizava o input da
data para preencher tema, conhecimentos ou objetivos. Isso podia substituir a
data por texto e fazer o SIPAE fechar o formulário.

Depois de substituir a extensão, clique em **Recarregar** em chrome://extensions.


## Versão 1.2 — correção da importação

O Chrome fecha o popup da extensão quando o seletor de arquivos é aberto.
Por isso, a importação agora acontece em uma aba própria.

Clique em **Importar aulas.json**, selecione o arquivo e espere a mensagem
**Arquivo importado com sucesso**. Depois volte ao SIPAE e abra novamente
o popup da extensão.


## Versão 1.4 — correção definitiva dos Campos de Experiência

O diagnóstico do SIPAE mostrou os IDs reais dos cinco checkboxes:

- exp1001 — O Eu, o Outro e o Nós
- exp1002 — Corpo, Gestos e Movimentos
- exp1003 — Traços, Sons, Cores e Formas
- exp1004 — Escuta, Fala, Pensamento e Imaginação
- exp1005 — Espaço, Tempo, Quantidades, Relações e Transformações

A extensão agora marca diretamente pelos IDs do sistema, sem depender da
estrutura visual do HTML.


## Versão 1.5 — avanço automático

A extensão agora salva a próxima posição antes de iniciar o preenchimento.
Isso evita que uma atualização do SIPAE ou o fechamento do popup faça a
extensão permanecer na mesma aula.

Se o preenchimento falhar, a posição anterior é restaurada automaticamente.
# PreenchimentoAutomaticoSIPAE
