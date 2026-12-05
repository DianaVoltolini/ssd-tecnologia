import type { Metadata } from "next";
import { Download, Headphones, MessageCircle, Monitor, ShieldCheck } from "lucide-react";
import Header from "@/src/components/layout/Header";
import Footer from "@/src/components/layout/Footer";

const description = "Acesse o suporte remoto da SSD Tecnologia pelo Windows. Baixe o aplicativo portátil oficial do RustDesk e autorize o atendimento na sua tela.";

export const metadata: Metadata = {
  title: "Suporte remoto",
  description,
  alternates: { canonical: "/suporte" },
  openGraph: { title: "Suporte remoto | SSD Tecnologia", description, url: "/suporte", locale: "pt_BR", type: "website" },
};

const download = "https://github.com/rustdesk/rustdesk/releases/download/1.5.3/rustdesk-1.5.3-x86_64.exe";
const contact = "https://wa.me/5547999874509?text=" + encodeURIComponent("Olá! Preciso de suporte remoto da SSD Tecnologia.");

const steps = [
  {
    icon: Download,
    title: "Baixe o assistente de suporte",
    description: "Baixe o aplicativo no computador que receberá o atendimento remoto.",
  },
  {
    icon: Monitor,
    title: "Abra o aplicativo e informe seu ID",
    description: "Execute o arquivo baixado nos downloads e informe o ID mostrado na tela.",
  },
  {
    icon: ShieldCheck,
    title: "Autorize e acompanhe o atendimento",
    description: "Aceite a solicitação na tela e acompanhe o seu atendimento.",
  },
];

export default function SupportPage() {
  return (
    <>
      <Header />
      <main className="bg-[#F8FBFF]">
        <div className="mx-auto grid max-w-7xl items-start gap-8 px-6 py-10 sm:py-16 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1fr)] lg:gap-12 lg:py-20">
          <section className="min-w-0 lg:pt-6">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#002198]">
              <Headphones size={18} aria-hidden="true" /> Atendimento técnico SSD
            </p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-[#0B1020] sm:text-5xl">Suporte remoto</h1>
            <div className="mt-4 max-w-md space-y-3 text-base leading-relaxed text-slate-700">
              <p className="text-lg"><strong>Receba assistência no seu computador com nosso atendimento remoto!</strong></p>
              <p>Acione o suporte no WhatsApp e siga os passos ao lado para iniciar o processo.</p>
              <p>O atendimento será ativado assim que você aprovar a solicitação na tela junto ao técnico.</p>
              <p>Se precisar de mais informações ou suporte imediato, entre em contato conosco pelo WhatsApp!</p>
            </div>
            <a href={contact} target="_blank" rel="noopener noreferrer"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#DFE7F7] bg-white px-4 py-3 text-sm font-semibold text-[#002198] hover:border-[#0B5FFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B5FFF]">
              <MessageCircle size={18} aria-hidden="true" /> Falar com a SSD no WhatsApp
            </a>
          </section>

          <section aria-labelledby="support-steps" className="min-w-0 rounded-3xl border border-[#DFE7F7] bg-white p-4 shadow-sm sm:p-7">
            <h2 id="support-steps" className="text-xl font-semibold text-[#0B1020]">Como receber suporte</h2>
            <ol className="mt-4 divide-y divide-[#DFE7F7] rounded-2xl bg-[#F4F7FC] px-3 sm:px-4">
              {steps.map(({ icon: Icon, title, description }, i) => (
                <li key={title} className="flex gap-3 py-4">
                  <Icon size={21} aria-hidden="true" className="mt-0.5 shrink-0 text-[#002198]" />
                  <div>
                    <h3 className="text-sm font-semibold text-[#0B1020] sm:text-base">{i + 1}. {title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
            <a href={download}
              className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#002198] px-3 py-3 text-center text-sm font-semibold text-white! hover:bg-[#0645C1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B5FFF]">
              <Download size={18} aria-hidden="true" className="shrink-0" /> Baixar acesso remoto
            </a>
            <p className="mt-4 border-t border-[#DFE7F7] pt-4 text-sm leading-relaxed text-slate-700">
              Não informe senhas nem códigos de verificação. Recuse solicitações de pessoas que você não reconhece.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
