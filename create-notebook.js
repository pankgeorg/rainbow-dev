// Import polyfill and main library using ES modules
import "@plutojl/rainbow/node-polyfill";
import { Host, packageReviseWorker } from "@plutojl/rainbow";

async function createNotebook() {
	try {
		console.log('Connecting to Pluto host...');
		const host = new Host("http://localhost:1234");
		console.log('Creating notebook...');

		const worker = await host.createWorker(packageReviseWorker("GeometryOps", "/home/pgeorgakopoulos/pluto/GeometryOps.jl"));

		console.log('Notebook created:', worker.notebook_id);

		console.log('Waiting for notebook to be ready');
		await worker.wait(true);
		console.log('Notebook ready, executing code')

		const [success, result] = await worker.execute(`[1,2,3]`)

		console.log('Press Ctrl+C to exit\n');

		console.log(`Define a f() inside GeometryOps, to test revise`)
		for(;;){
			await worker.wait(false);
			console.log(`Revise run, cells recalculating`)
			await worker.wait(true);
			let [success, result] = await worker.execute(`🪟(GeometryOps.f())`)
			console.log(`Module ready, GeometryOps.f() = ${result}`)
			let [success2, result2] = await worker.execute(`🪟(Revise.errors())`)
			console.log(`Revise Errors = ${result2}`)
			console.log(`                    [success = ${success2}]`);
			if(result.length){
				console.log(`retrying revise:`)
				let [success3, result3] = await worker.execute(`Revise.retry()`);

				console.log(`${result3} retry `)}
		}



		// Handle graceful shutdown
		process.on('SIGINT', async () => {
			console.log('\n🔄 Shutting down...');
			clearInterval(statusInterval);

			worker.shutdown();
			process.exit(0);
		});

	} catch (error) {
		console.error('❌ Error:', error.message);
		if (error.stack) {
			console.error('Stack trace:', error.stack);
		}
		process.exit(1);
	}
}

createNotebook();
