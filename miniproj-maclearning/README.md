# Mini-projeto Titanic · Trilha UFPE

O notebook percorre os oito passos da prática de machine learning. A partir dos dados de 891 passageiros, ele compara uma árvore de decisão com um modelo de referência e estima a chance de sobrevivência de um perfil editável.

[Ver notebook](pratica_titanic_aluno.ipynb) · [Abrir no Google Colab](https://colab.research.google.com/github/rafael-ramos-c/Trilha/blob/main/miniproj-maclearning/pratica_titanic_aluno.ipynb)

## Como executar

No Colab, abra o notebook e execute as células de cima para baixo. Para guardar uma versão editável no Drive, use **Arquivo → Salvar uma cópia no Drive**. O Seaborn baixa o CSV do Titanic no primeiro uso.

Para rodar localmente, instale as dependências e inicie o JupyterLab na pasta do projeto.

```bash
python -m pip install jupyterlab pandas seaborn matplotlib scikit-learn==1.9.1
python -m jupyterlab
```

## Resultados

| Medida | Resultado |
| --- | ---: |
| Passageiros no treino e no teste | 712 / 179 |
| Acurácia da régua no teste | 61,5% |
| Acurácia da árvore de profundidade 3 no treino | 82,6% |
| Acurácia da árvore de profundidade 3 no teste | 79,3% |
| Acertos da árvore no teste | 142 de 179 |
| Sobreviventes classificados como mortos | 24 |
| Mortos classificados como sobreviventes | 13 |

A árvore ganhou 17,9 pontos percentuais sobre a régua no teste, usando as proporções antes do arredondamento. A varredura de profundidades mostrou que, sem limite, a acurácia de treino sobe para 98,2% e a de teste fica em 79,9%. A diferença ajuda a identificar overfitting.

O passo 8 usa o perfil de exemplo do slide, com 18 anos, sexo masculino, terceira classe e tarifa de £8. O modelo estima 11,0% de sobrevivência. Edite a variável `voce` para testar outros perfis.

Dados e referência da implementação. [CSV do Titanic no repositório do Seaborn](https://github.com/mwaskom/seaborn-data/blob/master/titanic.csv) · [Árvores de decisão no scikit-learn](https://scikit-learn.org/stable/modules/tree.html)
