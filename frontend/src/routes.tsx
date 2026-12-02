import type { RouteObject } from 'react-router'
import { Layout } from './components/Layout'
import { CompanyPage, ProgramTypePage, SkillPage, UniversityPage } from './pages/Detail'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { RouteError } from './pages/RouteError'

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Home /> },
      { path: 'universities/:id', element: <UniversityPage /> },
      { path: 'program-types/:id', element: <ProgramTypePage /> },
      { path: 'companies/:id', element: <CompanyPage /> },
      { path: 'skills/:id', element: <SkillPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]
