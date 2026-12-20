import type { RouteObject } from 'react-router'
import { GamePage } from '../pages/GamePage/GamePage'
import { HomePage } from '../pages/HomePage/HomePage'
import { NotFoundPage } from '../pages/NotFoundPage/NotFoundPage'
import { PlayersPage } from '../pages/PlayersPage/PlayersPage'
import { RootLayout } from './RootLayout'

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'games/:gameId', element: <GamePage /> },
      { path: 'players', element: <PlayersPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
