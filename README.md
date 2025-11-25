# Guardian ISP - Sistema de Monitoramento Avançado

O **Guardian ISP** é uma plataforma moderna de observabilidade para Provedores de Internet (ISPs), focada em UX fluida, detecção de anomalias com IA e visualização de dados em tempo real.

## 🚀 Funcionalidades

*   **Painel NOC em Tempo Real**: Visualização de tráfego, alertas e estado da rede.
*   **Next AI Analyst**: Assistente virtual integrado ao Google Gemini para análise de incidentes e sugestão de comandos.
*   **Proteção DDoS**: Monitoramento de vetores de ataque e integração com mitigação.
*   **Flow Analysis**: Gráficos detalhados de NetFlow/IPFIX.
*   **Relatórios Automatizados**: Geração de PDFs técnicos com resumos executivos escritos por IA.

## 📦 Instalação em Produção (Debian 13)

Este projeto inclui um script automatizado que instala todas as dependências (Node.js, Nginx), compila a aplicação e configura o servidor web.

### Passo 1: Clonar
```bash
git clone https://github.com/seu-usuario/guardian-isp.git
cd guardian-isp
```

### Passo 2: Configurar API Key (IA)
Crie um arquivo `.env` na raiz com sua chave do Google Gemini (necessário para o Next AI funcionar):
```bash
echo "VITE_API_KEY=sua_chave_aqui" > .env
```

### Passo 3: Executar Instalador
Dê permissão e execute o script:
```bash
chmod +x install.sh
sudo ./install.sh
```

O sistema estará disponível na porta **80** do servidor.

## 🛠 Desenvolvimento Local

```bash
npm install
npm run dev
```

## 📄 Licença
Proprietário. Todos os direitos reservados.