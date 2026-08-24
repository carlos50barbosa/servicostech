import type { Metadata } from 'next';
import { Briefcase, Check, Layers, Ruler, Shirt, ShoppingBag, Sparkles } from 'lucide-react';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { Reveal } from '@/components/ui/Reveal';
import { MockupBoard } from '@/components/ui/MockupBoard';
import { WhatsAppIcon } from '@/components/ui/Icons';
import { Button } from '@/components/ui/Button';
import { Galeria } from '@/components/sections/Galeria';
import { Processo } from '@/components/sections/Processo';
import { Orcamento } from '@/components/sections/Orcamento';
import { mensagens, site } from '@/data/site';
import { portfolio } from '@/data/portfolio';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export const metadata: Metadata = {
  title: 'Uniformes esportivos e corporativos personalizados',
  description:
    'Camisa, shorts, meião, agasalho esportivo e bermuda de passeio personalizados para o seu time, além de uniforme corporativo para empresas. Arte digital antes da produção, em Taboão da Serra/SP.',
  alternates: { canonical: `${site.url}/uniformes/` },
  openGraph: {
    title: `Uniformes esportivos e corporativos — ${site.nome}`,
    description:
      'Camisa, shorts, meião, agasalhos e bermudas sob medida para o seu time — e uniforme corporativo para empresas.',
    url: `${site.url}/uniformes/`,
  },
};

const pecas = [
  {
    icone: Shirt,
    titulo: 'Camisa',
    itens: [
      'Gola careca, polo ou V',
      'Manga curta ou regata',
      'Escudo do time aplicado',
      'Nome e número por jogador',
      'Espaço para patrocinadores',
    ],
  },
  {
    icone: Ruler,
    titulo: 'Shorts (calção)',
    itens: [
      'Modelagem campo, society ou futsal',
      'Numeração combinando com a camisa',
      'Cordão interno e bolso opcional',
      'Tamanhos infantil ao adulto',
    ],
  },
  {
    icone: Sparkles,
    titulo: 'Meião',
    itens: [
      'Cores lisas ou combinadas ao kit',
      'Punho reforçado',
      'Pode ser vendido avulso',
      'Fecha o kit completo do time',
    ],
  },
  {
    icone: Layers,
    titulo: 'Agasalho esportivo',
    itens: [
      'Jaqueta e calça em conjunto',
      'Ou peça avulsa, só a jaqueta',
      'Escudo, nome do time e do atleta',
      'Para aquecimento, viagem e frio',
    ],
  },
  {
    icone: ShoppingBag,
    titulo: 'Bermuda de passeio',
    itens: [
      'Para usar fora de campo',
      'Modelo liso ou personalizado',
      'Avulsa ou junto com o kit',
      'Vários tamanhos',
    ],
  },
];

const modalidades = [
  {
    nome: 'Futebol de campo',
    texto:
      'Modelagem tradicional, tecido com boa respirabilidade para jogo em grama. Kit completo com camisa, shorts e meião.',
  },
  {
    nome: 'Society',
    texto:
      'Peça um pouco mais justa, pensada para jogos rápidos em grama sintética. Muito procurada por times de empresa.',
  },
  {
    nome: 'Futsal',
    texto:
      'Modelagem e tecido de quadra: mais leve, com secagem rápida. Numeração também no shorts.',
  },
  {
    nome: 'Escolinhas e grupos',
    texto:
      'Pedidos grandes com numeração sequencial, controle por lista de nomes e reposição de peças depois.',
  },
];

const corporativo = [
  'Camisa polo, camiseta e camisa de manga longa',
  'Logo da empresa aplicado em bordado ou estampa',
  'Nome do funcionário e do setor em cada peça',
  'Pedidos de poucas ou de muitas unidades',
  'Reposição depois, mantendo o mesmo padrão',
];

export default function UniformesPage() {
  const destaque = portfolio[1] ?? portfolio[0];

  return (
    <>
      <section className="pb-16 pt-[calc(var(--header-h)+3rem)] lg:pb-20 lg:pt-[calc(var(--header-h)+5rem)]">
        <div className="mx-auto grid max-w-conteudo items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="marcador-secao text-vermelho">Uniformes personalizados</p>
            <h1 className="mt-5 text-display-lg text-carvao">
              Camisa, shorts e meião com a cara do seu time
            </h1>
            <p className="mt-6 max-w-xl text-body-lg text-carvao-claro">
              A gente produz o kit inteiro sob medida: você escolhe o modelo, o tecido e as cores, e
              a gente aplica escudo, nome do time e a numeração de cada jogador. Também fazemos
              agasalho esportivo, bermuda de passeio e uniforme corporativo para empresas. A arte
              digital vem antes — nada é costurado sem a sua aprovação.
            </p>

            <ul className="mt-8 space-y-2.5 text-[0.9375rem] text-carvao-claro">
              {[
                'Kit completo ou peças avulsas',
                'Do pedido de 1 peça ao lote da escolinha inteira',
                'Retirada em Taboão da Serra ou envio para todo o Brasil',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-verde" strokeWidth={2.5} />
                  {item}
                </li>
              ))}
            </ul>

            <Button href={buildWhatsAppUrl(mensagens.uniformes)} className="mt-9">
              <WhatsAppIcon className="h-5 w-5" />
              Pedir orçamento no WhatsApp
            </Button>
          </div>

          <MockupBoard uniforme={destaque} tamanho="hero" className="mx-auto max-w-[400px]" />
        </div>
      </section>

      <section className="border-t border-carvao/10 py-20 lg:py-24">
        <div className="mx-auto max-w-conteudo px-5 sm:px-8">
          <SectionTitle
            marcador="As peças"
            titulo="O que a gente produz sob medida"
            descricao="Tudo é combinado no atendimento. Se o seu time quiser algo fora do padrão, é só falar."
          />

          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {pecas.map((peca, i) => {
              const Icone = peca.icone;
              return (
                <Reveal key={peca.titulo} delay={i * 60}>
                  <div className="h-full border border-carvao/10 bg-white p-8">
                    <Icone aria-hidden="true" className="h-8 w-8 text-verde" strokeWidth={1.25} />
                    <h3 className="mt-6 text-title text-carvao">{peca.titulo}</h3>
                    <ul className="mt-5 space-y-2.5 text-[0.9375rem] text-carvao-claro">
                      {peca.itens.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-verde" strokeWidth={2.5} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-carvao/10 bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-conteudo px-5 sm:px-8">
          <SectionTitle marcador="Modalidades" titulo="Para onde o seu time joga" />

          <div className="mt-14 grid gap-px border border-carvao/10 bg-carvao/10 sm:grid-cols-2">
            {modalidades.map((modalidade, i) => (
              <Reveal key={modalidade.nome} delay={i * 60}>
                <div className="h-full bg-white p-8">
                  <h3 className="text-title text-carvao">{modalidade.nome}</h3>
                  <p className="mt-3 text-[0.9375rem] leading-relaxed text-carvao-claro">
                    {modalidade.texto}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="corporativo" className="scroll-mt-24 border-t border-carvao/10 py-20 lg:py-24">
        <div className="mx-auto grid max-w-conteudo gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            <SectionTitle
              marcador="Uniforme corporativo"
              titulo="A marca da sua empresa vestida pela equipe"
              descricao="É uma categoria à parte do esportivo: camisa e camiseta com o logo do seu negócio, para a equipe do dia a dia, a loja, a feira ou o evento."
            />
            <Button
              href={buildWhatsAppUrl(mensagens.corporativo)}
              className="mt-9"
              tamanho="md"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Orçar uniforme da empresa
            </Button>
          </div>

          <Reveal delay={60}>
            <div className="flex h-full flex-col justify-center border border-carvao/10 bg-white p-8 lg:p-10">
              <Briefcase aria-hidden="true" className="h-8 w-8 text-verde" strokeWidth={1.25} />
              <ul className="mt-7 space-y-3.5 text-[0.9375rem] text-carvao-claro">
                {corporativo.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-verde" strokeWidth={2.5} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <Galeria />
      <Processo />
      <Orcamento />
    </>
  );
}
