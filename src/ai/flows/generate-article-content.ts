
/**
 * @fileOverview Bu dosya, özet bilgiye dayalı SEO uyumlu uzun makale içeriği üretmek için bir Genkit akışı tanımlar.
 * Not: Statik export uyumluluğu için 'use server' kaldırıldı.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateArticleContentInputSchema = z.object({
  title: z.string().describe('Makalenin ana başlığı.'),
  excerpt: z.string().describe('Makalenin kısa özeti veya ana fikri.'),
});
export type GenerateArticleContentInput = z.infer<
  typeof GenerateArticleContentInputSchema
>;

const GenerateArticleContentOutputSchema = z.object({
  content: z.string().describe('HTML formatında üretilmiş 1000 kelimelik SEO uyumlu makale içeriği.'),
});
export type GenerateArticleContentOutput = z.infer<
  typeof GenerateArticleContentOutputSchema
>;

export async function generateArticleContent(
  input: GenerateArticleContentInput
): Promise<GenerateArticleContentOutput> {
  return generateArticleContentFlow(input);
}

const generateArticlePrompt = ai.definePrompt({
  name: 'generateArticlePrompt',
  input: {schema: GenerateArticleContentInputSchema},
  output: {schema: GenerateArticleContentOutputSchema},
  prompt: `Sen uzman bir teknoloji editörü ve SEO uzmanısın. 

Aşağıdaki Başlık ve Özet bilgilerini kullanarak, yaklaşık 1000 kelime uzunluğunda, kapsamlı ve SEO uyumlu bir makale yaz.

Başlık: {{{title}}}
Özet: {{{excerpt}}}

Kurallar:
1. İçeriği HTML formatında (<h2>, <p>, <ul, <li> etiketlerini kullanarak) üret.
2. 1000 kelime hedefine ulaşmak için konuyu derinlemesine analiz et, alt başlıklar oluştur.
3. Giriş, gelişme ve sonuç bölümleri olsun.
4. Okuyucuyu bilgilendirici ve profesyonel bir dil kullan.
5. Sadece HTML gövdesini döndür, <html> veya <body> etiketleri kullanma.`,
});

const generateArticleContentFlow = ai.defineFlow(
  {
    name: 'generateArticleContentFlow',
    inputSchema: GenerateArticleContentInputSchema,
    outputSchema: GenerateArticleContentOutputSchema,
  },
  async input => {
    const {output} = await generateArticlePrompt(input);
    return output!;
  }
);
