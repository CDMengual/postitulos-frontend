import {
  QueryStatsOutlined,
  HistoryOutlined,
  HomeOutlined,
  SchoolOutlined,
  CalendarMonthOutlined,
  CoPresentOutlined,
  PeopleOutlined,
  AssignmentTurnedInOutlined,
  DescriptionOutlined,
  DomainOutlined,
  PersonOutlined,
} from "@mui/icons-material";
import type { UserRole } from "@/features/usuarios";

interface MenuGroup {
  title: string;
  items: Array<{ label: string; path: string; roles: UserRole[]; icon: React.ElementType }>;
}

export const menuGroups: MenuGroup[] = [
  {
    title: "",
    items: [
      {
        label: "Inicio",
        path: "/gestion",
        roles: ["ADMIN", "REFERENTE"],
        icon: HomeOutlined,
      },
    ],
  },
  {
    title: "Gestión académica",
    items: [
      {
        label: "Postítulos",
        path: "/gestion/postitulos",
        roles: ["ADMIN", "REFERENTE"],
        icon: SchoolOutlined,
      },
      {
        label: "Cohortes",
        path: "/gestion/cohortes",
        roles: ["ADMIN"],
        icon: CalendarMonthOutlined,
      },
      {
        label: "Aulas",
        path: "/gestion/aulas",
        roles: ["ADMIN", "REFERENTE"],
        icon: CoPresentOutlined,
      },
      {
        label: "Cursantes",
        path: "/gestion/cursantes",
        roles: ["ADMIN"],
        icon: PeopleOutlined,
      },
    ],
  },
  {
    title: "Inscripciones",
    items: [
      {
        label: "Inscripciones",
        path: "/gestion/inscripciones",
        roles: ["ADMIN", "REFERENTE"],
        icon: AssignmentTurnedInOutlined,
      },
      {
        label: "Formularios",
        path: "/gestion/formularios",
        roles: ["ADMIN"],
        icon: DescriptionOutlined,
      },
    ],
  },
  {
    title: "Administración",
    items: [
      {
        label: "Institutos",
        path: "/gestion/institutos",
        roles: ["ADMIN"],
        icon: DomainOutlined,
      },
      {
        label: "Usuarios",
        path: "/gestion/usuarios",
        roles: ["ADMIN"],
        icon: PersonOutlined,
      },
      {
        label: "Seguimiento",
        path: "/gestion/seguimiento",
        roles: ["ADMIN"],
        icon: QueryStatsOutlined,
      },
      {
        label: "Auditoría",
        path: "/gestion/auditoria",
        roles: ["ADMIN"],
        icon: HistoryOutlined,
      },
    ],
  },
];
