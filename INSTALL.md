# Guia de Instalação Nativa: Guardian ISP no Debian 13

Este guia detalha o processo que o script `install.sh` executa. Use este guia se precisar realizar a instalação manualmente passo-a-passo ou para auditar o processo.

## Requisitos
*   Debian 12 (Bookworm) ou 13 (Trixie)
*   Acesso Root
*   Conexão com Internet

---

## Processo Manual (Caso não use o script)

### 1. Instalar Node.js v20
O Debian Stable muitas vezes traz versões antigas do Node. Usamos o repositório NodeSource.

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs build-essential
```

### 2. Compilar a Aplicação
O React precisa ser "transpilado" de TypeScript para JavaScript estático.

```bash
cd /opt/guardian-isp
# Definir variável de ambiente para IA (Opcional)
# export VITE_API_KEY=xxx
npm install
npm run build
```
Isso cria a pasta `dist/` com o site pronto.

### 3. Configurar Nginx
Instale o Nginx para servir os arquivos estáticos com alta performance.

```bash
apt-get install -y nginx
mkdir -p /var/www/guardian
cp -r dist/* /var/www/guardian/
chown -R www-data:www-data /var/www/guardian
```

Configure o virtual host (`/etc/nginx/sites-available/guardian`) garantindo que o redirecionamento para `index.html` (Try Files) esteja ativo, pois é uma Single Page Application (SPA).

### 4. Otimização de Sistema (Sysctl)
Para ambientes com mais de 10.000 conexões/hora, aumente os limites do kernel:

```bash
sysctl -w net.core.somaxconn=65535
sysctl -w net.ipv4.tcp_tw_reuse=1
```

---

## Troubleshooting

**Erro 404 ao recarregar página:**
Certifique-se que o Nginx tem `try_files $uri $uri/ /index.html;`.

**Erro de Permissão:**
Verifique se o usuário `www-data` tem acesso à pasta `/var/www/guardian`.
