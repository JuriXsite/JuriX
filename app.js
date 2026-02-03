const $ = (id) => document.getElementById(id);

const WHATSAPP_NUM = "5511921004554";
const SUPPORT_EMAIL = "advogadosinteligentes00@gmail.com";
const PIX_KEY = "8fdc8bd8-e9a8-42f0-9f8e-c8f474133416";

function maskKey(key){
  if(!key) return "—";
  const k = key.trim();
  if(k.length <= 8) return k;
  return k.slice(0,4) + "••••-••••-" + k.slice(-4);
}

function setChip(type, text){
  const chip = $("chipStatus");
  chip.classList.remove("chip--ok","chip--bad");
  if(type === "ok") chip.classList.add("chip--ok");
  if(type === "bad") chip.classList.add("chip--bad");
  chip.textContent = text;
}

function openWhatsApp(msg){
  window.open(`https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent(msg)}`, "_blank");
}

function copyText(text){
  navigator.clipboard.writeText(text).then(()=>{
    alert("Copiado!");
  }).catch(()=>{
    alert("Não deu pra copiar automaticamente. Copie manualmente.");
  });
}

function wireMercadoPago(btnId, planName){
  const btn = $(btnId);
  if(!btn) return;

  btn.addEventListener("click", (e)=>{
    e.preventDefault();
    const link = btn.dataset.mp || "#";

    if(!link || link.includes("COLE_AQUI")){
      // Sem link ainda -> manda pro WhatsApp pra fechar manualmente
      const msg =
`Olá! Quero assinar o JuriX (${planName}).
E-mail: ${SUPPORT_EMAIL}

Ainda não encontrei o link de pagamento. Pode me enviar?
(Se preferir, posso pagar no Pix.)`;
      openWhatsApp(msg);
      return;
    }

    window.location.href = link;
  });
}

function loadSaved(){
  const saved = localStorage.getItem("jurix_license") || "";
  if(saved){
    $("licenseMasked").textContent = maskKey(saved);
    $("licenseInput").value = saved;
    setChip("ok","Licença cadastrada");
    $("validity").textContent = "Aguardando validação online";
    $("msg").textContent = "Chave salva no navegador. Próximo passo: validar no servidor real (Oracle).";
    $("msg").classList.add("msg--ok");
  }
}

document.addEventListener("DOMContentLoaded", ()=>{
  $("year").textContent = new Date().getFullYear();

  // Assinar via Mercado Pago (links você cola depois)
  wireMercadoPago("btnMensal", "Mensal");
  wireMercadoPago("btnAnual", "Anual");

  // Botão Pix WhatsApp
  $("btnPixWA").addEventListener("click", (e)=>{
    e.preventDefault();
    const msg =
`Olá! Quero assinar o JuriX (Pix manual).
E-mail: ${SUPPORT_EMAIL}

Vou pagar no Pix e enviar o comprovante.
Pode me mandar a licença após confirmar?

Chave Pix:
${PIX_KEY}`;
    openWhatsApp(msg);
  });

  // Gerenciar assinatura (por enquanto WhatsApp)
  $("btnGerenciar").addEventListener("click", (e)=>{
    e.preventDefault();
    const msg =
`Olá! Preciso de suporte com a assinatura do JuriX:
- Trocar cartão / pagamento
- Cancelar / reativar
- Não recebi licença
Meu e-mail: ${SUPPORT_EMAIL}`;
    openWhatsApp(msg);
  });

  // Copiar Pix
  $("btnCopyPix").addEventListener("click", ()=> copyText(PIX_KEY));

  // Ativação local (por enquanto)
  $("btnAtivar").addEventListener("click", ()=>{
    const key = $("licenseInput").value.trim();
    $("msg").classList.remove("msg--ok","msg--bad");

    if(!key || key.length < 8){
      $("msg").textContent = "Cole uma chave válida (mínimo 8 caracteres).";
      $("msg").classList.add("msg--bad");
      setChip("bad","Chave inválida");
      $("validity").textContent = "—";
      return;
    }

    localStorage.setItem("jurix_license", key);
    $("licenseMasked").textContent = maskKey(key);

    $("msg").textContent = "Licença salva! Próximo passo: conectar ao servidor para validar (ativo/expirado).";
    $("msg").classList.add("msg--ok");
    setChip("ok","Licença cadastrada");
    $("validity").textContent = "Em breve: validação online";
  });

  $("btnLimpar").addEventListener("click", ()=>{
    localStorage.removeItem("jurix_license");
    $("licenseInput").value = "";
    $("licenseMasked").textContent = "—";
    $("msg").textContent = "";
    $("msg").classList.remove("msg--ok","msg--bad");
    setChip("", "Aguardando ativação");
    $("validity").textContent = "—";
  });

  loadSaved();
});
