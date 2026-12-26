-- Nutrients per 100 g (kcal; carbs, protein, fat, fiber in grams).
-- Source: TACO, 4th ed. (NEPA/UNICAMP, 2011); "TACO n" is the food number in that table.
-- Whole milk has no values in TACO ("under re-evaluation"): USDA FoodData Central, SR Legacy.
-- TACO "Tr" (trace) and "NA" (not applicable) are stored as 0.
-- TACO carbs are total carbohydrate by difference, so they include fiber.
insert into public.foods (name, image_url, calories, carbs, protein, fat, fiber) values
  ('Arroz branco cozido', 'https://images.unsplash.com/photo-1516684732162-798a0062be99?w=100&h=100&fit=crop', 128, 28.1, 2.5, 0.2, 1.6), -- TACO 3: Arroz, tipo 1, cozido
  ('Arroz integral cozido', null, 124, 25.8, 2.6, 1.0, 2.7), -- TACO 1: Arroz, integral, cozido
  ('Feijão carioca cozido', 'https://images.pexels.com/photos/30635687/pexels-photo-30635687.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop', 76, 13.6, 4.8, 0.5, 8.5), -- TACO 561: Feijão, carioca, cozido
  ('Feijão preto cozido', null, 77, 14.0, 4.5, 0.5, 8.4), -- TACO 567: Feijão, preto, cozido
  ('Pão francês', null, 300, 58.6, 8.0, 3.1, 2.3), -- TACO 53: Pão, trigo, francês
  ('Aveia em flocos', null, 394, 66.6, 13.9, 8.5, 9.1), -- TACO 7: Aveia, flocos, crua
  ('Mandioca cozida', null, 125, 30.1, 0.6, 0.3, 1.6), -- TACO 129: Mandioca, cozida
  ('Banana-prata', null, 98, 26.0, 1.3, 0.1, 2.0), -- TACO 182: Banana, prata, crua
  ('Maçã com casca', null, 56, 15.2, 0.3, 0, 1.3), -- TACO 222: Maçã, Fuji, com casca, crua
  ('Mamão papaia', null, 40, 10.4, 0.5, 0.1, 1.0), -- TACO 226: Mamão, Papaia, cru
  ('Abacate', 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=100&h=100&fit=crop', 96, 6.0, 1.2, 8.4, 6.3), -- TACO 163: Abacate, cru
  ('Ovo cozido', null, 146, 0.6, 13.3, 9.5, 0), -- TACO 488: Ovo, de galinha, inteiro, cozido/10minutos
  ('Peito de frango grelhado', null, 159, 0, 32.0, 2.5, 0), -- TACO 410: Frango, peito, sem pele, grelhado
  ('Carne moída cozida', 'https://images.pexels.com/photos/13994283/pexels-photo-13994283.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop', 212, 0, 26.7, 10.9, 0), -- TACO 326: Carne, bovina, acém, moído, cozido
  ('Leite integral', null, 61, 4.8, 3.2, 3.3, 0), -- USDA FDC 171265: Milk, whole, 3.25% milkfat, with added vitamin D
  ('Queijo minas frescal', null, 264, 3.2, 17.4, 20.2, 0), -- TACO 461: Queijo, minas, frescal
  ('Brócolis cozido', null, 25, 4.4, 2.1, 0.5, 3.4), -- TACO 100: Brócolis, cozido
  ('Cenoura cozida', null, 30, 6.7, 0.8, 0.2, 2.6), -- TACO 109: Cenoura, cozida
  ('Tomate', null, 15, 3.1, 1.1, 0.2, 1.2), -- TACO 157: Tomate, com semente, cru
  ('Azeite de oliva', null, 884, 0, 0, 100, 0) -- TACO 260: Azeite, de oliva, extra virgem
on conflict (name) do nothing;

-- Household measures: carbohydrate counting manual (2009) in chatBot/data/pdfs, Annex II
-- ("colher de sopa" is the manual's "cheia"; "fatia" is "fatia média"; "unidade" is "unidade média").
-- The milk glass is 240 ml in the manual, stored as 240 g.
-- The manual has no carioca beans: that spoon comes from IBGE, Tabela de Medidas Referidas
-- (POF 2008-2009), item 6303102 "Feijão (preto, mulatinho, roxo, rosinha, etc.)".
-- Gram labels ("50 g") are plain weights, not household measures.
insert into public.food_portions (food_id, position, label, grams)
select f.id, v.position, v.label, v.grams
from (values
  ('Arroz branco cozido', 1, '50 g', 50), ('Arroz branco cozido', 2, 'colher de sopa', 25),
  ('Arroz integral cozido', 1, '50 g', 50), ('Arroz integral cozido', 2, 'colher de sopa', 20),
  ('Feijão carioca cozido', 1, '50 g', 50), ('Feijão carioca cozido', 2, 'colher de sopa', 17), -- spoon: IBGE, see above
  ('Feijão preto cozido', 1, '50 g', 50), ('Feijão preto cozido', 2, 'colher de sopa', 17),
  ('Pão francês', 1, 'unidade', 50), ('Pão francês', 2, '25 g', 25),
  ('Aveia em flocos', 1, '15 g', 15), ('Aveia em flocos', 2, 'colher de sopa', 15),
  ('Mandioca cozida', 1, '50 g', 50), ('Mandioca cozida', 2, 'colher de sopa', 30),
  ('Banana-prata', 1, 'unidade', 40), ('Banana-prata', 2, '10 g', 10),
  ('Maçã com casca', 1, 'unidade', 130), ('Maçã com casca', 2, '10 g', 10),
  ('Mamão papaia', 1, '50 g', 50), ('Mamão papaia', 2, 'colher de sopa', 40),
  ('Abacate', 1, '50 g', 50), ('Abacate', 2, 'colher de sopa', 45),
  ('Ovo cozido', 1, 'unidade', 45), ('Ovo cozido', 2, '10 g', 10),
  ('Peito de frango grelhado', 1, '50 g', 50),
  ('Carne moída cozida', 1, '50 g', 50), ('Carne moída cozida', 2, 'colher de sopa', 25),
  ('Leite integral', 1, 'copo duplo', 240), ('Leite integral', 2, '50 g', 50),
  ('Queijo minas frescal', 1, '10 g', 10),
  ('Brócolis cozido', 1, '50 g', 50), ('Brócolis cozido', 2, 'colher de sopa', 10),
  ('Cenoura cozida', 1, '50 g', 50), ('Cenoura cozida', 2, 'colher de sopa', 40),
  ('Tomate', 1, '50 g', 50), ('Tomate', 2, 'fatia', 15),
  ('Azeite de oliva', 1, 'colher de sopa', 8), ('Azeite de oliva', 2, '5 g', 5)
) as v (food, position, label, grams)
join public.foods f on f.name = v.food
on conflict do nothing;

-- Recipes already in src/features/recipe-details/@constants. They inform no fat or fiber.
insert into public.recipes (title, image_url, description, calories, carbs, protein, preparation) values
  ('Maminha ao molho de ervas', 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&h=300&fit=crop',
   'Maminha suculenta preparada na panela de pressão e servida com um cremoso molho de ervas frescas. Receita leve, saborosa e com baixo teor de carboidratos, ideal para uma refeição nutritiva.',
   193, 1.7, 21.8,
   'Tempere a maminha com o sal e o alho. Aqueça o azeite em uma panela de pressão e doure a carne de todos os lados. Acrescente um pouco de água e leve ao fogo por cerca de 20 minutos. Retire, espere sair a pressão e corte a carne em fatias. Molho: Bata as ervas, o caldo de legumes e o amido no liquidificador. Despeje em uma panela e leve ao fogo até engrossar. Retire, acrescente o creme de leite, misture e sirva sobre a carne fatiada.'),
  ('Risoto do mar', 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=300&h=200&fit=crop',
   'Risoto leve e cremoso de badejo, preparado com arroz integral, brócolis e açafrão, finalizado com creme de leite light e parmesão. Uma receita equilibrada, saborosa e nutritiva, ideal para quem busca uma refeição reconfortante com bom aporte de proteínas e controle de gorduras.',
   233, 16.2, 10.8,
   'Aqueça o azeite em uma panela antiaderente e doure as tiras de peixe. Retire e reserve. Na mesma panela, refogue a cebola. Acrescente o arroz, o vinho e metade do caldo de galinha e deixe ferver. Diminua o fogo e cozinhe o arroz regando com o restante do caldo de galinha até que o líquido reduza e o arroz fique macio. Adicione o creme de leite, o peixe, o brócolis e o açafrão e misture. Desligue o fogo, junte o parmesão e sirva em seguida.'),
  ('Nhoque ao molho mediterrâneo', 'https://diabetes.org.br/wp-content/uploads/2021/06/nhoque-ao-molho-1.jpg',
   'Nhoque leve de mandioquinha, preparado com claras e servido com um molho de legumes frescos à base de berinjela, abobrinha e tomate. Uma receita equilibrada, saborosa e nutritiva, ideal para uma refeição completa, com bom teor de carboidratos e baixo teor de gorduras.',
   216, 35, 7.1,
   'Massa: Misture a mandioquinha, as claras, a margarina e o sal. Aos poucos, adicione a farinha até obter uma massa firme. Faça rolinhos com a massa e corte-os em pedaços ou bolinhas. Coloque uma panela grande com 4 litros de água no fogo e quando ferver, adicione os nhoques, aos poucos, até que subam à superfície. Coloque em uma travessa e reserve. Molho: Aqueça o azeite em uma panela antiaderente e refogue o alho e a cebola até dourarem. Acrescente a berinjela, a abobrinha, os tomates, a água, o purê de tomate e o sal. Deixe apurar bem. Cubra os nhoques com o molho e polvilhe o queijo. Leve ao forno apenas para aquecer. Se quiser, decore com manjericão.'),
  ('Ravióli de cúrcuma com alho-poró', 'https://diabetes.org.br/wp-content/uploads/2021/06/ravioli-de-curcuma-1.jpg',
   'Ravióli de cúrcuma com alho-poró é uma receita leve e nutritiva, ideal para quem busca uma refeição equilibrada. A cúrcuma confere um sabor único à massa e o alho-poró adiciona um toque de sabor suave.',
   273, 34.3, 10.9,
   'Massa: Coloque todos os ingredientes em um processador até obter uma massa firme. Deixe descansar por 15 minutos. Em uma mesa enfarinhada, abra a mistura com um rolo de massa. Corte rodelas de 6 cm e coloque um cubo de queijo no meio. Feche como se fosse um pastel. Cozinhe em panela grande com água abundante. Escorra e coloque em um refratário. Molho: Aqueça o azeite e refogue o alho-poró em fogo baixo até amaciar. Junte o manjericão, mexa um pouco e adicione os raviólis e as azeitonas. Misture e sirva decorado com folhas de manjericão.'),
  ('Charutinho caipira', 'https://diabetes.org.br/wp-content/uploads/2021/06/charutinho.jpg', null,
   70, 4.8, 9.4,
   'Corte cada folha de couve ao meio e escalde-as em água fervente. Reserve. Recheio: Misture todos os ingredientes. Coloque um pouco de recheio sobre cada metade das folhas de couve e enrole-as como um charuto. Molho: Misture os ingredientes. Em uma panela, acomode os charutinhos, um ao lado do outro, e regue com o molho. Tampe a panela e leve ao fogo baixo por cerca de 30 minutos. Salpique a salsinha e sirva.'),
  ('Estrogonofe de frango com berinjela', 'https://diabetes.org.br/wp-content/uploads/2021/06/estrogonofe-de-frango-com-berinjela-1.jpg', null,
   120, 5.4, 11.6,
   'Tempere o frango com o sal e a pimenta. Aqueça o azeite e doure o frango. Junte a cebola e a berinjela e refogue para amaciar. Misture o restante dos ingredientes, com exceção do creme de leite e da salsa, e deixe por cerca de 5 minutos. Retire, acrescente o creme de leite e a salsa e sirva na hora.')
on conflict (title) do nothing;

insert into public.recipe_ingredients (recipe_id, position, section, quantity, name, pantry_item_id)
select r.id, v.position, v.section, v.quantity, v.name, v.pantry
from (values
  (1, 'Maminha ao molho de ervas'), (2, 'Risoto do mar'), (3, 'Nhoque ao molho mediterrâneo'),
  (4, 'Ravióli de cúrcuma com alho-poró'), (5, 'Charutinho caipira'), (6, 'Estrogonofe de frango com berinjela')
) as k (no, title)
join public.recipes r on r.title = k.title
join (values
  (1, 1, 'main', '1', 'maminha em peça', 'carne'),
  (1, 2, 'main', '1 colher (chá) de', 'sal', null),
  (1, 3, 'main', '2 dentes de', 'alho amassados', null),
  (1, 4, 'main', '1 colher (sopa) de', 'azeite de oliva', 'azeite'),
  (1, 5, 'sauce', '2 colheres (sopa) de', 'manjericão', null),
  (1, 6, 'sauce', '2 colheres (sopa) de', 'salsa', null),
  (1, 7, 'sauce', '2 colheres (sopa) de', 'tomilho', null),
  (1, 8, 'sauce', '1 xícara (chá) de', 'caldo de legumes', null),
  (1, 9, 'sauce', '1 colher (sobremesa) de', 'amido de milho', null),
  (1, 10, 'sauce', '½ embalagem de', 'creme de leite light', 'leite'),
  (2, 1, 'main', '1 colher (sopa) de', 'azeite de oliva', 'azeite'),
  (2, 2, 'main', '200 g de', 'filé de badejo cortado em tiras', 'peixe'),
  (2, 3, 'main', '1', 'cebola pequena ralada', 'legumes'),
  (2, 4, 'main', '½ xícara (chá) de', 'arroz integral', 'arroz'),
  (2, 5, 'main', '½ xícara (chá) de', 'vinho branco', null),
  (2, 6, 'main', '2 xícaras (chá) de', 'caldo de galinha (0% gordura)', null),
  (2, 7, 'main', '½ xícara (chá) de', 'creme de leite light', 'leite'),
  (2, 8, 'main', '1 xícara (chá) de', 'brócolis cozido e picado', 'legumes'),
  (2, 9, 'main', '1 colher (chá) de', 'açafrão em pó', null),
  (2, 10, 'main', '1 colher (sopa) de', 'queijo parmesão ralado light', 'queijo'),
  (3, 1, 'pasta', '4 xícaras (chá) de', 'mandioquinha cozida e amassada', 'legumes'),
  (3, 2, 'pasta', '4', 'claras', 'ovos'),
  (3, 3, 'pasta', '2 colheres (sopa) de', 'margarina cremosa sem sal', null),
  (3, 4, 'pasta', '2 colheres (café) de', 'sal', null),
  (3, 5, 'pasta', '1 xícara (chá) de', 'farinha de trigo, aproximadamente', null),
  (3, 6, 'sauce', '1 colher (sopa) de', 'azeite de oliva', 'azeite'),
  (3, 7, 'sauce', '2 dentes de', 'alho amassados', null),
  (3, 8, 'sauce', '1', 'cebola picada', 'legumes'),
  (3, 9, 'sauce', '1', 'berinjela cortada em tiras', 'legumes'),
  (3, 10, 'sauce', '1', 'abobrinha cortada em tiras', 'legumes'),
  (3, 11, 'sauce', '4', 'tomates sem pele e sem sementes picados', 'legumes'),
  (3, 12, 'sauce', '½ xícara (chá) de', 'água', null),
  (3, 13, 'sauce', '½ xícara (chá) de', 'purê de tomate', null),
  (3, 14, 'sauce', '1 colher (café) de', 'sal', null),
  (3, 15, 'sauce', '2 colheres (sopa) de', 'queijo parmesão light ralado', 'queijo'),
  (3, 16, 'sauce', '', 'Manjericão fresco a gosto (opcional)', null),
  (4, 1, 'pasta', '2 xícaras (chá) de', 'farinha de trigo', null),
  (4, 2, 'pasta', '2', 'ovos', 'ovos'),
  (4, 3, 'pasta', '1 colher (sopa) de', 'azeite de oliva', 'azeite'),
  (4, 4, 'pasta', '1 colher (café) de', 'sal', null),
  (4, 5, 'pasta', '1 colher (chá) de', 'cúrcuma (açafrão-de-raiz)', null),
  (4, 6, 'pasta', '50 g de', 'queijo de minas light cortado em cubos', 'queijo'),
  (4, 7, 'sauce', '2 colheres (sopa) de', 'azeite de oliva', 'azeite'),
  (4, 8, 'sauce', '1', 'alho-poró cortado em fatias finas', 'legumes'),
  (4, 9, 'sauce', '4 folhas de', 'manjericão fresco', null),
  (4, 10, 'sauce', '8', 'azeitonas pretas grandes', null),
  (5, 1, 'main', '6 folhas de', 'couve-manteiga grandes', 'legumes'),
  (5, 2, 'filling', '200 g de', 'carne moída magra', 'carne'),
  (5, 3, 'filling', '½', 'cebola ralada', 'legumes'),
  (5, 4, 'filling', '½ lata de', 'milho verde', 'legumes'),
  (5, 5, 'filling', '1 colher (sopa) de', 'salsa picada', null),
  (5, 6, 'filling', '1 colher (chá) de', 'sal', null),
  (5, 7, 'sauce', '1 e ½ xícara (chá) de', 'caldo de legumes (0% de gordura)', null),
  (5, 8, 'sauce', '½ xícara (chá) de', 'purê de tomate', null),
  (5, 9, 'sauce', '', 'Salsa bem picada (opcional)', null),
  (6, 1, 'main', '300 g de', 'filé de frango cortado em tiras', 'frango'),
  (6, 2, 'main', '1 colher (sopa) de', 'sal', null),
  (6, 3, 'main', '1 pitada de', 'pimenta-do-reino branca', null),
  (6, 4, 'main', '1 colher (chá) de', 'azeite de oliva', 'azeite'),
  (6, 5, 'main', '1', 'cebola picada', 'legumes'),
  (6, 6, 'main', '1', 'berinjela média cortada em cubos', 'legumes'),
  (6, 7, 'main', '3', 'tomates sem pele e sem sementes picados', 'legumes'),
  (6, 8, 'main', '1 colher (sopa) de', 'mostarda', null),
  (6, 9, 'main', '2 colheres (sopa) de', 'catchup light', null),
  (6, 10, 'main', '1 colher (chá) de', 'molho inglês', null),
  (6, 11, 'main', '1 caixinha de', 'creme de leite light (200 g)', 'leite'),
  (6, 12, 'main', '', 'Salsa picada a gosto', null)
) as v (no, position, section, quantity, name, pantry) on v.no = k.no
on conflict do nothing;

-- Only real national services. Fictional pharmacies or partners must not be seeded.
insert into public.support_locations (name, address, phone, category) values
  ('SAMU', 'Emergência médica, atendimento por telefone', '192', 'Outro'),
  ('Disque Saúde (SUS)', 'Informações de saúde, atendimento por telefone', '136', 'Outro')
on conflict (name, address) do nothing;
