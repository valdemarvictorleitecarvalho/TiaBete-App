export const recipes = [
    {
        id: "1",
        title: "Maminha ao molho de ervas",
        image:
            "https://images.unsplash.com/photo-1544025162-d76694265947?w=400&h=300&fit=crop",
        description:
            "Maminha suculenta preparada na panela de pressão e servida com um cremoso molho de ervas frescas. Receita leve, saborosa e com baixo teor de carboidratos, ideal para uma refeição nutritiva.",
        carbs: "1,7g",
        protein: "21,8g",
        calories: "193",
        ingredients: {
            main: [
            "1 maminha em peça",
            "1 colher (chá) de sal",
            "2 dentes de alho amassados",
            "1 colher (sopa) de azeite de oliva"
            ],
            sauce: [
            "2 colheres (sopa) de manjericão",
            "2 colheres (sopa) de salsa",
            "2 colheres (sopa) de tomilho",
            "1 xícara (chá) de caldo de legumes",
            "1 colher (sobremesa) de amido de milho",
            "½ embalagem de creme de leite light"
            ]
        },
        preparation: `Tempere a maminha com o sal e o alho. Aqueça o azeite em uma panela de  pressão e doure a carne de todos os lados. Acrescente um pouco de água e leve ao fofo por cerca de 20 minutos. Retire, espere sair a pressão e  corte a carne em fatias. Molho: Bata as ervas, o caldo de legumes e o amido no liquidificador. Despeje em uma panela e leve ao fogo até engrossar. Retire, acrescente o creme de leite, misture e sirva sobre a carne fatiada.`
    },
    { 
        id: "2", 
        title: "Risoto do mar", 
        image: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=300&h=200&fit=crop",
        description: "Risoto leve e cremoso de badejo, preparado com arroz integral, brócolis e açafrão, finalizado com creme de leite light e parmesão. Uma receita equilibrada, saborosa e nutritiva, ideal para quem busca uma refeição reconfortante com bom aporte de proteínas e controle de gorduras.",
        carbs: "16,2g",
        protein: "10,8g",
        calories: "233",
        ingredients: {
            main: [
                "1 colher (sopa) de azeite de oliva",
                "200 g de filé de badejo cortado em tiras",
                "1 cebola pequena ralada",
                "½ xícara (chá) de arroz integral",
                "½ xícara (chá) de vinho branco",
                "2 xícaras (chá) de caldo de galinha (0% gordura)",
                "½ xícara (chá) de creme de leite light",
                "1 xícara (chá) de brócolis cozido e picado",
                "1 colher (chá) de açafrão em pó",
                "1 colher (sopa) de queijo parmesão ralado light",
            ],
        },
        preparation: `Aqueça o azeite em uma panela antiaderente e doure as tiras de peixe. Retire e reserve. Na mesma panela, refogue a cebola. Acrescente o arroz, o vinho e metade do caldo de galinha e deixe ferver. Diminua o fogo e cozinhe o arroz regando com o restante do caldo de galinha até que o líquido reduza e o arroz fique macio. Adicione o creme de leite, o peixe, o brócolis e o açafrão e misture. Desligue o fogo, junte o parmesão e sirva em seguida.`,
    },
    { 
        id: "3", 
        title: "Nhoque ao molho mediterrâneo", 
        image: "https://diabetes.org.br/wp-content/uploads/2021/06/nhoque-ao-molho-1.jpg",
        description: "Nhoque leve de mandioquinha, preparado com claras e servido com um molho de legumes frescos à base de berinjela, abobrinha e tomate. Uma receita equilibrada, saborosa e nutritiva, ideal para uma refeição completa, com bom teor de carboidratos e baixo teor de gorduras.",
        carbs: "35g",
        protein: "7,1g",
        calories: "216",
        ingredients: {
            main: [],
            pasta: [
                "4 xícaras (chá) de mandioquinha cozida e amassada",
                "4 claras",
                "2 colheres (sopa) de margarina cremosa sem sal",
                "2 colheres (café) de sal",
                "1 xícara (chá) de farinha de trigo, aproximadamente",
            ],
            sauce: [
                "1 colher (sopa) de azeite de oliva",
                "2 dentes de alho amassados",
                "1 cebola picada",
                "1 berinjela cortada em tiras",
                "1 abobrinha cortada em tiras",
                "4 tomates sem pele e sem sementes picados",
                "½ xícara (chá) de água",
                "½ xícara (chá) de purê de tomate",
                "1 colher (café) de sal",
                "2 colheres (sopa) de queijo parmesão light ralado",
                "Manjericão fresco a gosto (opcional)",
            ]
        },
        preparation: `Massa: Misture a mandioquinha, as claras, a margarina e o sal. Aos poucos, adicione a farinha até obter uma massa firme. Faça rolinhos com a massa e corte-os em pedaços ou bolinhas. Coloque uma panela grande com 4 litros de água no fogo e quando ferver, adicione os nhoques, aos poucos, até que subam à superfície. Coloque em uma travessa e reserve. Molho: Aqueça o azeite em uma panela antiaderente e refogue o alho e a cebola até dourarem. Acrescente a berinjela, a abobrinha, os tomates, a água, o purê de tomate e o sal. Deixe apurar bem. Cubra os nhoques com o molho e polvilhe o queijo. Leve ao forno apenas para aquecer. Se quiser, decore com manjericão. ` 
    },
    { 
        id: "4", 
        title: "Ravióli de cúrcuma com alho-poró", 
        image: "https://diabetes.org.br/wp-content/uploads/2021/06/ravioli-de-curcuma-1.jpg",
        description: "Ravióli de cúrcuma com alho-poró é uma receita leve e nutritiva, ideal para quem busca uma refeição equilibrada. A massa é preparada com farinha de trigo integral e cúrcuma, que confere um sabor único e propriedades antioxidantes. O alho-poró adiciona um toque de sabor suave e contribui para o valor nutricional da refeição.",
        carbs: "34,3g",
        protein: "10,9g",
        calories: "273",
        ingredients: {
            main: [],
            pasta: [
                "2 xícaras (chá) de farinha de trigo",
                "2 ovos",
                "1 colher (sopa) de azeite de oliva",
                "1 colher (café) de sal",
                "1 colher (chá) de cúrcuma (açafrão-de-raiz)",
                "50 g de queijo de minas light cortado em cubos",
            ],
            sauce: [
                "2 colheres (sopa) de azeite de oliva",
                "1 alho-poró cortado em fatias finas",
                "4 folhas de manjericão fresco",
                "8 azeitonas pretas grandes",
            ]
        },
        preparation: `Massa: Coloque todos os ingredientes em um processador até obter uma massa firme. Deixe descansar por 15 minutos. Em uma mesa enfarinhada, abra a mistura com um rolo de massa. Corte rodelas de 6 cm e coloque um cubo de queijo no meio. Feche como se fosse um pastel. Cozinhe em panela grande com água abundante. Escorra e coloque em um refratário. Molho: Aqueça o azeite e refogue o alho-poró em fogo baixo até amaciar. Junte o manjericão, mexa um pouco e adicione os raviólis e as azeitonas. Misture e sirva decorado com folhas de manjericão.` 
    },
    { 
        id: "5", 
        title: "Charutinho caipira", 
        image: "https://diabetes.org.br/wp-content/uploads/2021/06/charutinho.jpg",
        description: "",
        carbs: "4,8g",
        protein: "9,4g",
        calories: "70",
        ingredients: {
            main: [
                "6 folhas de couve-manteiga grandes",
            ],
            pasta: [],
            filling: [
                "200 g de carne moída magra",
                "½ cebola ralada",
                "½ lata de milho verde",
                "1 colher (sopa) de salsa picada",
                "1 colher (chá) de sal",
            ],
            sauce: [
                "1 e ½ xícara (chá) de caldo de legumes (0% de gordura)",
                "½ xícara (chá) de purê de tomate",
                "Salsa bem picada (opcional)",
            ]
        },
        preparation: `Corte cada folha de couve ao meio e escalde-as em água fervente. Reserve. Recheio: Misture todos os ingredientes. Coloque um pouco de recheio sobre cada metade das folhas de couve e enrole-as como um charuto. Molho: Misture os ingredientes. Em uma panela, acomode os charutinhos, um ao lado do outro, e regue com o molho. Tampe a panela e leve ao fogo baixo por cerca de 30 minutos. Salpique a salsinha e sirva. `
    },
    { 
        id: "6", 
        title: "Estrogonofe de frango com berinjela", 
        image: "https://diabetes.org.br/wp-content/uploads/2021/06/estrogonofe-de-frango-com-berinjela-1.jpg",
        description: "",
        carbs: "5,4g",
        protein: "11,6g",
        calories: "120",
        ingredients: {
            main: [
                "300 g de filé de frango cortado em tiras",
                "1 colher (sopa) de sal",
                "1 pitada de pimenta-do-reino branca",
                "1 colher (chá) de azeite de oliva",
                "1 cebola picada",
                "1 berinjela média cortada em cubos",
                "3 tomates sem pele e sem sementes picados",
                "1 colher (sopa) de mostarda",
                "2 colheres (sopa) de catchup light",
                "1 colher (chá) de molho inglês",
                "1 caixinha de creme de leite light (200 g)",
                "Salsa picada a gosto",
            ],
            pasta: [],
            filling: [],
            sauce: [],
        },
        preparation: `Tempere o frango com o sal e a pimenta. Aqueça o azeite e doure o frango. Junte a cebola e a berinjela e refogue para amaciar. Misture o restante dos ingredientes, com exceção do creme de leite e da salsa, e deixe por cerca de 5 minutos. Retire, acrescente o creme de leite e a salsa e sirva na hora.` 
    },
];  