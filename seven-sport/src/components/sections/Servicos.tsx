import Link from 'next/link';
import { ArrowUpRight, Building2, Goal, Shirt, Volleyball } from 'lucide-react';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { Reveal } from '@/components/ui/Reveal';

const servicos = [
  {
    icone: Shirt,
    titulo: 'Uniforme completo de futebol',
    texto: 'Camisa, calção e meião, com nome e número de cada jogador do elenco.',
    href: '/uniformes',
    linkRotulo: 'Ver detalhes dos uniformes',
  },
  {
    icone: Goal,
    titulo: 'Futsal e society',
    texto: 'Modelagem e tecido pensados para quadra: mais leve, secagem rápida.',
    href: '/uniformes',
    linkRotulo: 'Ver modelagens de quadra',
  },
  {
    icone: Building2,
    titulo: 'Escolinhas e empresas',
    texto: 'Pedidos com muitas peças, numeração sequencial e controle por lista.',
    href: '/uniformes',
    linkRotulo: 'Ver pedidos em volume',
  },
  {
    icone: Volleyball,
    titulo: 'Artigos esportivos',
    texto: 'Bolas de futebol, chuteiras e meiões disponíveis na loja em Taboão.',
    href: '/produtos',
    linkRotulo: 'Ver produtos da loja',
  },
];

export function Servicos() {
  return (
    <section id="servicos" className="scroll-mt-24 border-t border-carvao/10 py-20 lg:py-28">
      <div className="mx-auto max-w-conteudo px-5 sm:px-8">
        <SectionTitle
          marcador="O que fazemos"
          titulo="Do time de várzea ao uniforme da empresa"
          descricao="Tudo é produzido sob medida para o seu grupo. Nada de estoque pronto: você escolhe modelo, tecido, cores e o que vai escrito em cada peça."
        />

        <div className="mt-14 grid gap-px overflow-hidden border border-carvao/10 bg-carvao/10 sm:grid-cols-2 lg:grid-cols-4">
          {servicos.map((servico, i) => {
            const Icone = servico.icone;
            return (
              <Reveal key={servico.titulo} delay={i * 60}>
                <Link
                  href={servico.href}
                  aria-label={servico.linkRotulo}
                  className="group flex h-full flex-col bg-osso p-7 transition-colors duration-200 hover:bg-white"
                >
                  <Icone
                    aria-hidden="true"
                    className="h-8 w-8 text-verde transition-transform duration-300 ease-prancha group-hover:-translate-y-0.5"
                    strokeWidth={1.25}
                  />
                  <h3 className="mt-6 text-title text-carvao">{servico.titulo}</h3>
                  <p className="mt-3 flex-1 text-[0.9375rem] leading-relaxed text-carvao-claro">
                    {servico.texto}
                  </p>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-carvao-claro transition-colors group-hover:text-vermelho">
                    Saiba mais
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={2}
                    />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
