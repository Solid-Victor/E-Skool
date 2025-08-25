import { Compass, CreditCard, Home } from "lucide-react";
import { IDuotonBlack, AffiliateDuoToneBlack, GlobeDropToneBlack, ZapDouToneBlack } from "@/icons";

export type MenueProps = {
    id: number
    label: string
    icon: JSX.Element
    path: string
    section?: string
    intergration?: boolean
}

export const LANDING_PAGE_MENU: MenueProps[] = [
    {
       id: 0,
       label: "Home",
       icon: <Home/>,
       path: "/",
       section: "true"
    },
    {
        id: 1,
        label: "Pricing",
        icon: <CreditCard/>,
        path: "#pricing",
        section: "true"
    },
    {
        id: 2,
        label: "Explore",
        icon: <Compass/>,
        path: "/explore",
        // section: "true"
    }
]

export const SIDEBAR_SETTINGS_MENU: MenueProps[] = [
    {
        id: 0, 
        label: "General",
        icon: <IDuotonBlack/>,
        path:"",
    },
    {
        id: 1,
        label: "Subscription",
        icon: <CreditCard/>,
        path: "Subscriptions"
    },
    {
        id: 2, 
        label: "Affiliate",
        icon: <AffiliateDuoToneBlack/>,
        path: "affiliates"
    },
    {
        id: 3, 
        label: "Domain Config",
        icon: <GlobeDropToneBlack/>,
        path: "domains"
    },
    {
        id: 4, 
        label: "Integration",
        icon: <ZapDouToneBlack/>,
        path: "integrations"
    }
]

