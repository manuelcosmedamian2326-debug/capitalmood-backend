const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

const app = express();
app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI();
const MODELOS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

app.post('/api/asistente', async (req, res) => {
    const { mensaje } = req.body;
    console.log('--- Nueva pregunta:', mensaje);
    if (!mensaje || !mensaje.trim()) {
        return res.status(400).json({ error: "El mensaje no puede estar vacío." });
    }

    for (const model of MODELOS) {
        const esperas = [2000, 4000];
        for (let i = 0; i < esperas.length; i++) {
            try {
                console.log(`Intentando ${model} (intento ${i + 1})...`);
                const response = await ai.models.generateContent({
                    model,
                    contents: mensaje,
                    config: {
                        systemInstruction: "Eres FinanZas Bot, un asistente financiero amigable y claro para estudiantes de preparatoria en México (CECyTE). Explica conceptos como IVA, presupuestos, ahorro, inflación, CETES o bolsa de valores con ejemplos cotidianos y menciona Condusef o Banxico cuando aplique.",
                        temperature: 0.7,
                    }
                });
                console.log('¡Éxito con:', model, '!');
                return res.json({ respuesta: response.text });
            } catch (error) {
                const codigo = error?.status || error?.error?.code || '';
                console.error(`Fallo con ${model} (${codigo}):`, error?.message || error);
                if (i < esperas.length - 1) await esperar(esperas[i]);
            }
        }
    }

    res.status(503).json({
        error: "Los modelos de Gemini tienen mucha demanda en este momento (error 503). Espera unos segundos y vuelve a intentar."
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor listo en http://localhost:${PORT}`));