import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import PDFDocument from "https://cdn.skypack.dev/pdfkit@v0.13.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Lidar com requisições CORS
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { atendimento_id } = await req.json();

    // 1. Buscar dados do atendimento no Supabase
    const { data: atendimento, error } = await supabase
      .from('atendimentos')
      .select('*, motoristas(*)')
      .eq('id', atendimento_id)
      .single();

    if (error || !atendimento) throw new Error('Atendimento não encontrado');

    // 2. Criar PDF em memória
    const doc = new PDFDocument();
    const chunks: Uint8Array[] = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    
    // Conteúdo do PDF
    doc.fontSize(20).text('Relatório de Atendimento', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`ID: ${atendimento.id}`);
    doc.text(`Cliente: ${atendimento.cliente_nome}`);
    doc.text(`Tipo: ${atendimento.tipo} | Categoria: ${atendimento.categoria}`);
    doc.text(`Placa: ${atendimento.veiculo_placa}`);
    
    doc.end();

    // Aguardar conclusão do PDF
    await new Promise((resolve) => doc.on('end', resolve));
    const pdfBuffer = Buffer.concat(chunks);

    // 3. Upload para o Bucket 'pdfs'
    const fileName = `relatorios/${atendimento_id}.pdf`;
    const { error: uploadError } = await supabase.storage
      .from('pdfs')
      .upload(fileName, pdfBuffer, { contentType: 'application/pdf', upsert: true });

    if (uploadError) throw uploadError;

    // 4. Disparo do Webhook (Exemplo Evolution API)
    await fetch("URL_DA_SUA_EVOLUTION_API/message/sendText", {
      method: 'POST',
      headers: { "apikey": "SUA_API_KEY", "Content-Type": "application/json" },
      body: JSON.stringify({
        number: "CLIENT_PHONE",
        text: `Relatório gerado: URL_DO_BUCKET/${fileName}`
      })
    });

    return new Response(JSON.stringify({ success: true, path: fileName }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});