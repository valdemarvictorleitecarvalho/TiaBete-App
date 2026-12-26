# Rede de apoio persistente

## Contexto
Os contatos vivem em memória (`contacts-repository.ts`) e somem ao sair da tela, como a própria tela avisa. O pedido de ajuda abre o WhatsApp de um contato por vez.

## Objetivo
Manter os contatos salvos na conta, com o mesmo pedido de ajuda de hoje.

## Fora de escopo
- Alerta automático ou para todos os contatos, por decisão do usuário.
- Enviar a localização, editar contato, importar da agenda.

## Requisitos
- **R1** Contatos (nome, telefone, endereço opcional) ficam salvos na conta e reaparecem em outra sessão ou aparelho.
- **R2** Só o dono lê, cria e remove seus contatos. Excluir a conta remove os contatos.
- **R3** Nome e telefone são obrigatórios. O telefone aceita 10 ou 11 dígitos (Brasil com DDD) ou até 15 dígitos com código do país, limite do padrão E.164.
- **R4** Falha ao carregar, salvar ou remover aparece na tela. Ao falhar o salvamento, o formulário mantém o que foi digitado; ao falhar a remoção, o contato continua na lista.
- **R5** Um toque abre o WhatsApp de um único contato, com a mensagem atual. Nada é enviado sem o usuário confirmar no WhatsApp.
- **R6** Os textos da tela deixam de dizer que os contatos não ficam salvos e que o contato "receberá sua localização", porque o app não envia localização.

## Critérios de aceitação
- **CA1 (R1)** Dado um contato salvo, quando o usuário sai e volta à tela, então o contato está na lista.
- **CA2 (R2)** Dados dois usuários, quando um tenta ler, criar ou apagar contato do outro, então nenhuma linha é lida ou alterada.
- **CA3 (R3)** Dado o telefone `123`, quando tenta salvar, então vê o motivo e nada é gravado; o banco também recusa.
- **CA4 (R4)** Dada uma falha ao salvar, quando confirma, então vê o erro e os campos continuam preenchidos.
- **CA5 (R4)** Dada uma falha ao carregar, quando abre a tela, então vê erro, e não "você ainda não tem contatos".
- **CA6 (R5)** Dados dois contatos, quando toca no WhatsApp do primeiro, então abre uma janela, só para o primeiro.
- **CA7 (R6)** Dada a tela aberta, quando lê os textos, então não há promessa de envio de localização nem aviso de perda.

## Casos de borda
- Toque duplo em "Adicionar Contato" grava uma vez.
- Telefone digitado com parênteses, espaços ou `+55` continua abrindo o número certo.
- Sem internet a lista não carrega; o WhatsApp também depende de rede.

## Plano de testes
`npm run test:cov` (domínio, tela com o Supabase falso) e `npx supabase test db` (RLS e validação no banco).

## Riscos e perguntas em aberto
- São dados pessoais de terceiros. Ficam restritos ao dono e não entram em logs.
- Nenhuma pergunta bloqueia a implementação.
