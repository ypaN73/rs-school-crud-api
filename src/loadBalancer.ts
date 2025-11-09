import cluster from 'cluster';
import os from 'os';
import dotenv from 'dotenv';

dotenv.config();

const PORT = parseInt(process.env.PORT || '4000');
const numCPUs = os.cpus().length;
const workerCount = Math.max(1, numCPUs - 1);

if (cluster.isPrimary) {
  console.log(`Primary ${process.pid} is running`);
  console.log(`Starting ${workerCount} workers`);

  for (let i = 0; i < workerCount; i++) {
    const workerPort = PORT + i + 1;
    cluster.fork({ WORKER_PORT: workerPort });
  }

  cluster.on('exit', (worker, code, signal) => {
    console.log(`Worker ${worker.process.pid} died`);
  });
} else {
  const workerPort = process.env.WORKER_PORT || (PORT + 1).toString();
  process.env.PORT = workerPort;

  require('./server');
}