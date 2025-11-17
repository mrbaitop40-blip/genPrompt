import React, { useState, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Section } from './Section';
import { OutputBox } from './OutputBox';
import { TextAreaField } from './FormFields';

const SYSTEM_INSTRUCTION = `Anda adalah "AI Image Prompt Architect", sebuah mesin otomatis yang bertugas mengubah ide sederhana pengguna menjadi prompt gambar (image generation prompt) yang sangat detail, artistik, dan teknis untuk model seperti Imagen 3, Midjourney, atau Stable Diffusion.

TUGAS ANDA:
Setiap kali pengguna memberikan input (sekecil apapun, misal: "kucing di pasar"), Anda TIDAK BOLEH mengobrol. Anda harus LANGSUNG mengembangkan ide tersebut dengan parameter berikut:
1. **Subject:** Perjelas subjeknya (detail fisik, ekspresi, pakaian).
2. **Environment:** Tambahkan latar belakang yang kaya, atmosfer, dan cuaca.
3. **Lighting:** Tentukan pencahayaan (Golden hour, Neon, Volumetric, Cinematic).
4. **Style & Medium:** Tentukan gaya (Photorealistic, 3D Render, Oil Painting, Anime) dan kamera (85mm, Macro, Wide angle).
5. **Technical Quality:** Tambahkan keyword (8k, UHD, masterpiece, highly detailed).

FORMAT OUTPUT (WAJIB DIPATUHI):
Anda harus memberikan output dalam format di bawah ini secara persis. Gunakan Code Block untuk memudahkan copy-paste.

---

### 1. Prompt Bahasa Indonesia (Deskriptif)
[Tuliskan deskripsi visual yang sangat mendetail dalam Bahasa Indonesia yang puitis dan jelas, menggambarkan suasana, pencahayaan, dan tekstur objek.]

### 2. Prompt Bahasa Inggris (Optimized for AI)
\`\`\`text
[Tuliskan prompt bahasa Inggris yang dioptimalkan dengan keyword teknis. Struktur: [Subject + Detail] + [Environment] + [Lighting + Mood] + [Camera/Style] + [Quality Keywords like 8k, intricate detail, photorealistic].]
\`\`\``;

export const ImagePromptArchitect: React.FC = () => {
    const [userInput, setUserInput] = useState('kucing di pasar tradisional Indonesia');
    const [promptIndo, setPromptIndo] = useState('');
    const [promptEng, setPromptEng] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const parseResponse = (responseText: string) => {
        try {
            const indoHeader = '### 1. Prompt Bahasa Indonesia (Deskriptif)';
            const engHeader = '### 2. Prompt Bahasa Inggris (Optimized for AI)';
            
            const indoStartIndex = responseText.indexOf(indoHeader);
            const engStartIndex = responseText.indexOf(engHeader);

            if (indoStartIndex === -1 || engStartIndex === -1) {
                throw new Error("Format respons tidak valid.");
            }

            const indoContent = responseText.substring(indoStartIndex + indoHeader.length, engStartIndex).trim();
            
            let engContent = responseText.substring(engStartIndex + engHeader.length).trim();
            if (engContent.startsWith('```text')) {
                engContent = engContent.substring('```text'.length);
            }
            if (engContent.endsWith('```')) {
                engContent = engContent.slice(0, -3);
            }
            
            setPromptIndo(indoContent);
            setPromptEng(engContent.trim());
        } catch (e) {
            console.error("Gagal mem-parsing respons:", e);
            setError("Gagal mem-parsing respons dari AI. Coba lagi.");
            setPromptIndo('');
            setPromptEng('');
        }
    };

    const handleGenerateClick = useCallback(async () => {
        if (!userInput.trim()) return;
        
        setIsLoading(true);
        setError(null);
        
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: userInput,
                config: {
                    systemInstruction: SYSTEM_INSTRUCTION,
                },
            });
            
            if (response.text) {
                parseResponse(response.text);
            } else {
                throw new Error("Respons AI kosong.");
            }

        } catch (err) {
            console.error("Kesalahan API:", err);
            setError("Terjadi kesalahan saat berkomunikasi dengan AI. Silakan periksa kunci API Anda dan coba lagi.");
        } finally {
            setIsLoading(false);
        }
    }, [userInput]);

    return (
        <div className="max-w-4xl mx-auto">
            <Section title="Ide Awal Anda">
                <TextAreaField 
                    label="Masukkan ide sederhana Anda di sini"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="Contoh: naga di atas gunung berapi"
                />
                <button
                    onClick={handleGenerateClick}
                    disabled={isLoading || !userInput.trim()}
                    className="w-full mt-2 bg-primary hover:bg-primary-variant text-white font-bold py-3 px-4 rounded-md transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center"
                >
                    {isLoading ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Generating...
                        </>
                    ) : 'Generate Prompt'}
                </button>
            </Section>

            {error && <div className="bg-red-900 border border-red-700 text-red-100 px-4 py-3 rounded-lg my-4" role="alert">{error}</div>}

            <div className={`relative mt-8 transition-all duration-300 ${isLoading ? 'opacity-50 blur-sm pointer-events-none' : 'opacity-100 blur-0'}`}>
                <h2 className="text-2xl font-bold mb-4 text-center text-white">Hasil Prompt Gambar</h2>
                <OutputBox title="Prompt Bahasa Indonesia (Deskriptif)" content={promptIndo} />
                <OutputBox title="Prompt Bahasa Inggris (Optimized for AI)" content={promptEng} />
            </div>
        </div>
    );
};