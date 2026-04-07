# Relatório Parcial Intermodal Abril 2026

Este pacote contém um novo set de slides em HTML, organizado para edição rápida.

## Estrutura

- `index.html`: página inicial com links para todos os slides.
- `slides/`: arquivos HTML dos slides.
- `assets/report.css`: estilos compartilhados.
- `assets/report-data.js`: dados centrais do relatório.
- `assets/report-nav.js`: navegação entre slides.
- `dados/relatorio-campanha.csv`: cópia simplificada do dado bruto usado neste deck.

## Como editar

- Para trocar números e textos-base, edite primeiro [assets/report-data.js](/Users/oguidomingos/Documents/wp_sites/slides-plano-trafego-pago/reports/intermodal-parcial-abril-2026/assets/report-data.js).
- Para adicionar ou remover um slide, mexa em `slides/` e depois atualize a lista `SLIDES` em [assets/report-nav.js](/Users/oguidomingos/Documents/wp_sites/slides-plano-trafego-pago/reports/intermodal-parcial-abril-2026/assets/report-nav.js).
- Para mudar visual global, edite [assets/report.css](/Users/oguidomingos/Documents/wp_sites/slides-plano-trafego-pago/reports/intermodal-parcial-abril-2026/assets/report.css).

## Fonte dos dados

- Período: `27 de março de 2026 a 6 de abril de 2026`
- Campanha: `INTERMODAL 2026`
- Fonte original: `/Users/oguidomingos/Downloads/Relatório sem título.csv`

## Observação

O CSV recebido está agregado em nível de campanha. Este deck já traz leitura executiva do parcial, mas para um relatório mais forte ainda valem exports adicionais de:

- termos de pesquisa
- dispositivo
- dia e hora
- geografia
- conversões por ação
- impressões perdidas por orçamento e ranking
