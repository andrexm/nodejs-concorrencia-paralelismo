const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const { performance } = require('perf_hooks');

// 1. Definição do cálculo pesado (Fibonacci recursivo)
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

const inputNumber = 40; // Número para o cálculo

if (isMainThread) {
  /**
   * MODO 1: SEM WORKERS (Thread Principal)
   * Bloqueia o Event Loop durante a execução. [5, 6]
   */
  console.log(`--- Iniciando cálculo na Thread Principal (Sem Workers) ---`);
  const startSync = performance.now();
  const resultSync = fibonacci(inputNumber);
  const endSync = performance.now();
  console.log(`Resultado: ${resultSync}`);
  console.log(`Tempo total (Sem Worker): ${(endSync - startSync).toFixed(2)}ms\n`);

  /**
   * MODO 2: COM WORKER THREADS
   * Executa em paralelo, liberando a Thread Principal. [2, 7]
   */
  console.log(`--- Iniciando cálculo com Worker Thread ---`);
  const startWorker = performance.now();

  const worker = new Worker(__filename, {
    workerData: inputNumber
  });

  worker.on('message', (result) => {
    const endWorker = performance.now();
    console.log(`Resultado do Worker: ${result}`);
    console.log(`Tempo total (Com Worker): ${(endWorker - startWorker).toFixed(2)}ms`);
    console.log('Nota: O Worker permite que o Event Loop processe outras tarefas simultaneamente.');
  });

  worker.on('error', (err) => console.error(err));
  
  // Exemplo de que a Thread Principal continua livre enquanto o Worker trabalha
  console.log('A thread principal está livre para executar outras tarefas...');

} else {
  // Código que roda dentro do Worker [8, 9]
  const result = fibonacci(workerData);
  parentPort.postMessage(result);
}
