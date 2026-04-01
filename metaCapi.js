const axios = require('axios');

const PIXEL_ID = '1186413996757222';

/**
 * Envia um evento de conversão para a API de Conversões do Meta (CAPI).
 * 
 * @param {string} eventName Nome do evento (ex: 'InitiateCheckout', 'ViewContent')
 * @param {object} req Objeto de requisição do Express (para extrair IP e User-Agent)
 */
async function sendMetaEvent(eventName, req) {
    try {
        const accessToken = process.env.META_ACCESS_TOKEN;
        
        if (!accessToken) {
            console.warn('META_ACCESS_TOKEN não está definido. Ignorando envio CAPI.');
            return;
        }

        // Obtém IP e User-Agent do client garantindo a existência dos mesmos
        const clientIpAddress = req.ip || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '0.0.0.0';
        const clientUserAgent = req.headers['user-agent'] || 'Mozilla/5.0';
        const eventTime = Math.floor(Date.now() / 1000);

        const payload = {
            data: [
                {
                    event_name: eventName,
                    event_time: eventTime,
                    event_id: Date.now().toString(),
                    action_source: "website",
                    user_data: {
                        client_ip_address: clientIpAddress,
                        client_user_agent: clientUserAgent
                    }
                }
            ],
            test_event_code: "COLE_AQUI_O_CODIGO_DO_META"
        };

        const url = `https://graph.facebook.com/v18.0/${PIXEL_ID}/events`;

        const response = await axios.post(url, payload, {
            params: {
                access_token: accessToken
            }
        });

        console.log("CAPI enviado:", eventName);
        console.log("Resposta Meta CAPI:", response.data);
    } catch (error) {
        // Captura o erro internamente para não quebrar a requisição do usuário
        console.error("Erro CAPI:", error.response && error.response.data ? JSON.stringify(error.response.data) : error.message);
    }
}

module.exports = {
    sendMetaEvent
};
