Fase 1: Fundação e Infraestrutura (Supabase)
[ ] Modelagem do Banco (PostgreSQL): Criar tabelas principais (atendimentos, fotos, status_log, motoristas).

[ ] Políticas de Segurança (RLS): Implementar políticas de acesso estrito. Motorista só vê o que é dele; Admin vê tudo.

[ ] Configuração do Storage: Criar buckets para fotos com tamanhos limitados e políticas de leitura/escrita.

[ ] Edge Functions: Configurar o ambiente para geração de PDF (usando bibliotecas como puppeteer ou similares) e Webhooks de WhatsApp (Evolution API ou similar).

Fase 2: Estrutura do App (Flutter + Clean Architecture)
[ ] Setup do Projeto: Iniciar o projeto com a estrutura de pastas definida anteriormente.

[ ] Injeção de Dependências: Configurar o get_it para gerenciar os repositórios e serviços.

[ ] Camada de Dados (Local): Configurar o drift (SQLite) com as tabelas espelhadas do Supabase.

[ ] Camada de Rede: Configurar supabase_flutter com tratamento global de erros (Auth, conexão).

Fase 3: Núcleo "Offline-First"
[ ] Service de Sincronização: Criar a tabela sync_queue para armazenar intenções de mutação (INSERT/UPDATE).

[ ] Worker de Sync: Implementar um serviço de background (ou Timer) que verifica a conexão (connectivity_plus) e processa a fila de forma assíncrona.

[ ] Retry Policy: Implementar estratégia de Exponential Backoff para falhas de rede durante o envio ao Supabase.

Fase 4: Desenvolvimento das Features (Fluxo de Campo)
[ ] Módulo de Checklist: Interface de formulário com estados salvos localmente antes do envio.

[ ] Processamento de Imagens: Implementar flutter_image_compress para reduzir o peso antes da persistência local.

[ ] Assinatura Digital: Implementar componente de captura (canvas) e salvar como base64 ou blob temporário no banco local.

Fase 5: Integração e Automação
[ ] PDF Generation: Criar endpoint em Edge Function que recebe os dados, monta o documento e retorna o link público.

[ ] WhatsApp Automation: Integração com a API de disparo para enviar o link do PDF gerado.

[ ] Dashboard Administrativo: Criação das telas de métricas e visualização de atendimentos com filtros por status e tipo.

Fase 6: Testes e Estabilidade
[ ] Testes de Estresse: Simular perda total de internet por longos períodos para validar a resiliência da sync_queue.

[ ] Testes de Performance: Verificar se a compressão de imagem não trava a UI principal.

[ ] Refinamento de UI/UX: Ajustar o feedback visual para o motorista entender o que está "sincronizado" vs "pendente".

Vickalves123#