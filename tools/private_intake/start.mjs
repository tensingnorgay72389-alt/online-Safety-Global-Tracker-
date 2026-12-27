// This command is intentionally local-only: no external hosting or proxy.
import {fileURLToPath} from 'node:url'
import {createServer} from '../../dashboard/node_modules/vite/dist/node/index.js'
import {inbox} from './api.mjs'
import * as model from '../../dashboard/src/explore/model.ts'
const root=fileURLToPath(new URL('../../dashboard/',import.meta.url))
const fixture=process.argv.includes('--fixture')
const port=fixture?5191:5190
const privateRoute=inbox(model,port,fixture)
const server=await createServer({root,plugins:[{name:'local-intake',configureServer(s){s.middlewares.use(privateRoute)}}],server:{host:'127.0.0.1',port,strictPort:true,cors:false,fs:{allow:[root]}}})
await server.listen()
server.printUrls()
