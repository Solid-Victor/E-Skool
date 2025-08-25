import { Book, Briefcase, Building, Globe, GraduationCap, Home, RefreshCw, Users } from "lucide-react";

export type SchoolListProps = {
    id: string
    label: string
    icon: JSX.Element
    path: string
}

export const SCHOOL_LIST: SchoolListProps[] = [
    {
        id: "0",
        label: "All",
        icon: <RefreshCw />,
        path: ""
    },
    {
        id: "1",
        label: "Boarding",
        icon: <Building />,
        path: "boarding"
    },
    {
        id: "2",
        label: "Day",
        icon: <Home />,
        path: "day"
    },
    {
        id: "3",
        label: "Hybrid",
        icon: <GraduationCap />,
        path: "hybrid"
    },
    {
        id: "4",
        label: "Primary",
        icon: <Book />,
        path: "primary"
    },
    {
        id: "5",
        label: "Secondary",
        icon: <Users />,
        path: "secondary"
    },
    {
        id: "6",
        label: "College",
        icon: <Briefcase />,
        path: "college"
    },
    {
        id: "7",
        label: "International",
        icon: <Globe />,
        path: "international"
    }
]