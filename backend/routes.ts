// Every API route in one place: method + path -> controller. Paths are under /api.
import * as calendar from './controllers/calendarController'
import * as health from './controllers/healthController'
import * as posts from './controllers/postController'
import * as trips from './controllers/tripController'
import * as workspaces from './controllers/workspaceController'

type Handler = (req: Request, ...params: string[]) => Promise<Response>

export const routes: [method: string, path: string, handler: Handler][] = [
  ['GET', '/workspaces', workspaces.mine],
  ['POST', '/workspaces', workspaces.create],
  ['GET', '/workspaces/:id', workspaces.get],
  ['POST', '/workspaces/:id/media', workspaces.upload],
  ['GET', '/workspaces/:id/connect', workspaces.connectUrl],
  ['POST', '/workspaces/:id/connect', workspaces.connectFinish],
  ['POST', '/workspaces/:id/connect/page', workspaces.connectChoose],
  ['GET', '/workspaces/:id/posts', posts.month],
  ['POST', '/workspaces/:id/posts', posts.create],
  ['GET', '/posts/:id', posts.get],
  ['PUT', '/posts/:id', posts.update],
  ['DELETE', '/posts/:id', posts.remove],
  ['POST', '/posts/:id/:action', posts.move],
  ['GET', '/workspaces/:id/trips', trips.list],
  ['POST', '/workspaces/:id/trips', trips.create],
  ['GET', '/trips/:id', trips.get],
  ['POST', '/trips/:id/approve', trips.approveAll],
  ['GET', '/calendar/:file', calendar.feed],
  ['GET', '/health', health.ping],
]
