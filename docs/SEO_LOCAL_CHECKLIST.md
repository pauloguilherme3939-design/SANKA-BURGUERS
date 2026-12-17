# Checklist SEO Local — Sanka Burgers

## Google Business Profile (GBP)

### Configuração inicial
- [ ] Criar ou reivindicar o perfil em business.google.com
- [ ] Verificar a empresa (carta/telefone/e-mail)
- [ ] Preencher nome exato: **Sanka Burgers**
- [ ] Categoria principal: **Hamburgueria** ou **Lanchonete**
- [ ] Categorias secundárias: Restaurante, Delivery de comida
- [ ] Endereço completo com CEP (atualizar em `lib/brand.js → address / zipCode`)
- [ ] Área de entrega: Rio Claro e bairros próximos
- [ ] Telefone/WhatsApp: (16) 97406-9121
- [ ] Site: URL do site Sanka Burgers
- [x] Horário: seg–ter fechado; qua–qui e dom 18h30–23h30; sex–sáb 18h30–00h00

### Fotos (prioridade alta)
- [ ] Logo em alta resolução (mínimo 720×720)
- [ ] Foto de capa: burger mais visual do cardápio
- [ ] Fotos dos burgers (mínimo 10 fotos de pratos)
- [ ] Foto da fachada / ambiente
- [ ] Foto da equipe (gera humanização e confiança)

### Conteúdo
- [ ] Descrição (750 caracteres): incluir "lanche prensado", "Rio Claro", "estilo São Carlos", "hamburguer artesanal"
- [ ] Adicionar produtos/cardápio com preços e fotos
- [ ] Publicar pelo menos 1 "Atualização" por semana (promo, oferta, novo item)
- [ ] Responder TODAS as avaliações (positivas e negativas) em até 24h

### Avaliações
- [ ] Configurar `googleMapsUrl` em `lib/brand.js` após criar o perfil
- [ ] Ativar `isGoogleRatingActive: true` em brand.js quando atingir ≥ 10 avaliações reais com média ≥ 4.5
- [ ] Criar QR Code do link de avaliação e colocar no balcão/embalagens
- [ ] Pedir avaliação ao cliente via WhatsApp após entrega ("Tudo certo com o pedido? Se curtiu, deixa uma avaliação:")

---

## Site (já implementado)

- [x] FAQ com perguntas de cauda longa ("hamburgueria em Rio Claro", "lanche prensado Rio Claro")
- [x] Páginas de nicho: `melhor-hamburgueria-rio-claro.html`, `delivery-hamburgueria-rio-claro.html`, etc.
- [x] Seção de localização com horários
- [x] Schema `LocalBusiness` (verificar no `index.html`)
- [x] Meta description com cidade e categoria

---

## Distribuição de citações (NAP consistency)

Nome, Endereço e Telefone devem ser **idênticos** em todos os lugares:

- [ ] Google Business Profile
- [ ] iFood (quando ativar)
- [ ] Instagram bio
- [ ] Site (rodapé e página de localização)
- [ ] WhatsApp Business (nome do perfil)

---

## Prioridade de execução

1. Criar/verificar GBP → maior impacto imediato
2. Adicionar fotos de qualidade → CTR do mapa
3. Preencher `googleMapsUrl` no `brand.js` → ativa CTA "Avaliar no Google" no site
4. Conseguir 10+ avaliações reais → ativar `isGoogleRatingActive`
5. Publicar atualizações semanais no GBP

## Consistência do cardápio estruturado (JSON-LD)

- O build sincroniza apenas preços de itens já existentes no Menu JSON-LD, a partir de `lib/order-catalog.json`. Não altera precificação comercial, estoque, checkout ou a disponibilidade de pedidos.
- A associação usa SKU, nome exato ou alias explícito. Item desconhecido, catálogo inválido ou moeda incorreta interrompe a sincronização. A omissão de itens no Menu da home é um alerta para revisão, não uma instrução para inventar conteúdo.
- Para revisão antes da abertura, execute `npm run qa:prelaunch-seo`. O comando é somente leitura e retorna código 1 quando há divergências ou uma afirmação incompatível com pedidos ainda indisponíveis.
- A presença e coerência visual de FAQ, cardápio e informações locais devem ser conferidas em navegador após o build. Remova marcação de conteúdo que não esteja acessível ao visitante. O auditor de pré-inauguração não é um gate para operação já inaugurada.
- Preserve a fonte de preços mais recente da árvore homologada ao integrar alterações. Não copie o catálogo de uma branch antiga.
