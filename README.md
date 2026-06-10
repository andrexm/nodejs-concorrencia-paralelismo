# 🧠 Caderno Temático: Concorrência e Paralelismo em Node.js

## 📌 Contexto e Objetivos

**Assunto de interesse:**  
Concorrência (modelo assíncrono baseado em Event Loop) vs. Paralelismo (uso de Worker Threads e processos filhos) no ecossistema Node.js.

**Motivação:**  
Node.js é single-thread por padrão, mas aplicações reais precisam processar relatórios financeiros pesados, fazer uploads simultâneos para Azure Files ou S3 e executar tarefas CPU-bound sem travar o servidor. Este caderno temático apresenta boas práticas para lidar com esses problemas.

**Objetivos de estudo:**  
1. Compreender em profundidade o Event Loop (fases: timers, I/O, idle, poll, check, close).  
2. Diferenciar concorrência (I/O-bound) de paralelismo (CPU-bound).  
3. Implementar Worker Threads para operações pesadas (ex.: criptografia, ExcelJS, cálculos financeiros).  
4. Estudar padrões como **Producer-Consumer com filas** e **Pool de Workers**.  
5. Identificar e resolver memory leaks e event loop blocking.

---

## 📚 Curadoria de Fontes

### 📄 Fontes em Texto
| # | Título/Fonte | Link |
|---|--------------|------|
| 1 | "Don't Block the Event Loop" – Node.js Oficial | [link](https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop) |
| 2 | "Worker Threads" – Node.js Documentation | [link](https://nodejs.org/api/worker_threads.html) |
| 3 | "Design overview" – libuv docs | [link](https://docs.libuv.org/en/v1.x/design.html) |
| 4 | "Node.js Multi-Threading with Worker Threads" – DEV.to | [link](https://dev.to/dushmanta/nodejs-multi-threading-with-worker-threads-1nmj) |
| 5 | "BullMQ: Message Queue for Node.js" – BullMQ Docs | [link](https://docs.bullmq.io) |

### 🎥 Fontes em Vídeo
| # | Título/Fonte                                                      | Link |
|---|-------------------------------------------------------------------|---------------|
| 6 | Node.js Worker Threads Tutorial                                   | [YouTube](https://youtu.be/JTl6tQ4bqYA) |
| 7 | Worker Threads in Node.js The Secret to High-Performance Backends | [YouTube](https://youtu.be/Vej327jN8WI?si=4GQn1l_40rqgzh3u) |
| 8 | Node.js: gerenciando threads e processos                          | [Alura](https://www.alura.com.br/conteudo/nodejs-gerenciando-threads-processos) |
| 9 | 22. Concurrency & Parallelism: IO Bound vs CPU Bound              | [YouTube](https://youtu.be/bs9MEYRTA30?si=5-Rg4T2IPRJPzGkm) |
| 10 | Introduction to libuv: What's a Unicorn Velociraptor? - Colin Ihrig, Joyent | [YouTube](https://youtu.be/_c51fcXRLGw?si=7-I_Xr1h-_yL2ruT) |


---

## 🧪 Engenharia de Prompts e "Cicatrizes"

### ✅ Prompts que funcionaram bem

| Prompt | Resultado obtido | 
|--------|------------------|
| *"Explique o Event Loop detalhando as suas 6 fases e o momento em que cada uma é executada."* | Resposta técnica com microfases e exemplo de `setImmediate` vs `setTimeout`. |
| *"Qual a diferença entre o Event Loop e o Worker Pool?"* | Resposta contendo as responsabilidades e tipos de tarefa sobre as quais o Event Loop e o Worker Pool são usadas.
| *"Gere um código que simule um cálculo pesado (fibonacci recursivo) usando Worker Threads vs sem Workers. Mostre a diferença de tempo."* | Código executável com `performance.now()` e `parentPort.postMessage()`.
| *"Quais são os 3 maiores memory leaks em aplicações Node.js que rodam por semanas? Dê exemplos com código."* | Listou:  (1) Proliferação de Threads e Workers sem Pooling, (2) Gerenciamento Inadequado de Buffers e Objetos Transferíveis e (3) Acúmulo de Event Listeners e Cache Global. |

### ❌ Cicatrizes (dificuldades e aprendizados)
Por enquanto não tive nenhum problema com os resultados produzidos pelo NotebookLM, de modo que não foi necesserário em nenhum momento refinar a pergunta feita para obter os resultados corretos.

---

## 📖 Miniguia de Estudo

### 🧩 Resumo Estruturado

#### 1. Concorrência em Node.js
- **Mecanismo:** Event Loop + libuv (async I/O).
- **Quando usar:** Operações de rede, banco de dados, leitura de arquivos, APIs externas.
- **Exemplo:** `fs.promises.readFile` + `await` – libera o Event Loop enquanto o disco responde.

#### 2. Paralelismo em Node.js
- **Mecanismo:** Worker Threads, processos filhos (`child_process.fork`), ou cluster module.
- **Quando usar:** Cálculos matemáticos, criptografia, compressão, geração de PDF/Excel (ExcelJS pesado).

### 3. Arquitetura Recomendada para Processamento em Background
```text
[API Node] → [BullMQ Queue] → [Worker Threads] → [Resultado no S3/Banco]
```
- A fila evita sobrecarga instantânea.
- Workers isolam tarefas pesadas.

### 4. Prevenção de memory leaks
- **Use Pools:** Nunca crie threads ou processos em loops infinitos ou handlers de requisições.
- **Particionamento de Tarefas:** Para evitar que o acúmulo de tarefas bloqueie o processamento e a limpeza de recursos, divida tarefas grandes em sub-tarefas menores que permitam ao Event Loop "respirar".
- **Monitore o Heap:** Utilize ferramentas como (`worker.getHeapStatistics()`) para observar o crescimento da memória de fora da thread principal.

## 📘 Glossário
| Termo	       | Definição
|--------------|---------------------------------------------------------------------------------------------|
| Event Loop   | Mecanismo que gerencia a fila de callbacks, permitindo concorrência não-bloqueante.         |
| libuv	       | Biblioteca C que abstrai o sistema operacional e implementa o Event Loop.                   |
| Worker Thread| Thread real do sistema operacional (via worker_threads) para execução paralela de JS.|
| CPU-bound	   | Tarefa que consome mais processador do que I/O (ex.: loop pesado, criptografia).            |
| I/O-bound	   | Tarefa que espera principalmente por entrada/saída (ex.: requisição HTTP, query SQL).       |
| Memory Leak  | Acúmulo de memória não liberada, geralmente por variáveis globais ou timers não limpos.|
| Backpressure | Mecanismo de controle de fluxo em streams para evitar sobrecarga de memória.                |
| Producer     | Função/processo que cria tarefas e as insere na fila (ex: rota Express) |
| Queue        | Estrutura FIFO (First-In, First-Out) que armazena tarefas pendentes (ex: BullMQ, RabbitMQ, SQS) |
| Consumer     | Função/processo que consome tarefas da fila, geralmente rodando em Worker Thread ou processo separado |
| Backpressure | Mecanismo onde a fila solicita ao produtor para parar, evitando estouro de memória |
| Dead Letter Queue (DLQ) | Fila para tarefas que falharam N vezes, isso evita perder dados importantes |

## 🔁 Conjunto de Prompts Reutilizáveis (para revisões futuras)
```markdown
1. "Explique o Event Loop detalhando as suas 6 fases e o momento em que cada uma é executada."
2. "Mostre um padrão de Pool de Workers para processar 1000 itens sem criar 1000 threads."
3. "Explique o que acontece no Event Loop durante um `while(true)` dentro de um `setTimeout`."
4. "Como monitorar se o Event Loop está bloqueado em produção? Dê exemplos com 'perf_hooks' e 'diagnostic_channel'."
5. "Compare o uso de 'setImmediate' vs 'process.nextTick' vs 'setTimeout(..., 0)'. Qual impacta mais a concorrência?"
6. "Simule um memory leak intencional e mostre como detectá-lo com 'node --inspect' e Chrome DevTools."
7. "Como implementar um Worker Pool eficiente para tarefas de CPU?"
```

## 📎 Links Úteis
- Link público do NotebookLM com este caderno: [Concorrência vs Paralelismo](https://notebooklm.google.com/notebook/0e042880-b879-47f5-a4ed-260bd8dcc3aa)
- Apresentação gerada pelo NotebookLM: [Link](/Nodejs_Architecture_Blueprint.pdf)
- Exemplo de cálculo pesado com Fibonacci (gerado pelo NotebookLM): [Link](/fibonacci_comparison.js)
---

| 👨‍💻 Projeto parte do Bootcamp Corpay – Back-end do Zero a Prática (DIO).
