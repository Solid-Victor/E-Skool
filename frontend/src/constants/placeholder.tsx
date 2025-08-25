import {
    Chat,
    Courses,
    Document,
    Grid,
    Heart,
    MegaPhone,
    WhiteLabel,
} from "@/icons"

export type CreateSchoolPlaceholderProps = {
  id: string
  label: string 
  icon: JSX.Element
}

export const CREATE_SCHOOL_PLACEHOLDER: CreateSchoolPlaceholderProps[] = [
  {
    id: "0",
    label: "Highly engaging",
    icon: <MegaPhone />
  },
  {
    id: "1",
    label: "Easy to setup",
    icon: <Heart />
  },
  {
    id: "2",
    label: "School Chat and Posts",
    icon: <Chat />
  },
  {
    id: "3",
    label: "Students can create teams within Schools",
    icon: <Grid />
  },

  {
    id:"4",
    label: "Gemification",
    icon: <Document />
  },
  {
    id: "5",
    label: "Host unlimited courses",
    icon: <Courses />
  },
  {
    id: "6",
    label: "White-labeling outline",
    icon: <WhiteLabel />
  }
  
]