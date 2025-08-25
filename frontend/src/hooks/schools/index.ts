"use client "

import {
    onGetExploreSchool,
    onGetSchoolInfo,
    onSearchSchools,
    onUpDatedSchoolSettings,
    onUpdateSchoolGallery,
} from "@/actions/schools"
import { SchoolSettingsSchema } from "@/components/forms/school-settings/schema"
import { UpdateGallerySchema } from "@/components/forms/update-gallery/schema"
import { upload } from "@/lib/uploadcare"
import { validateURLString } from "@/lib/utils"
import { onClearList, onInfiniteScroll } from "@/redux/slices/infinite-scroll-slice"
import { onOnline } from "@/redux/slices/online-member-slice"
import { SchoolStateProps, onClearSearch, onSearch } from "@/redux/slices/search-slice"
import { AppDispatch } from "@/redux/store"
import { zodResolver } from "@hookform/resolvers/zod"
import { createClient } from "@supabase/supabase-js"
import {
    QueryFunctionContext,
    useMutation,
    useQuery,
} from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { JSONContent } from "novel"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { useDispatch } from "react-redux"
import { toast } from "sonner"
import { z } from "zod"

const supabaseClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
)

export const useSchoolChatOnline = (userId: string) => {
  const dispatch: AppDispatch = useDispatch()

  useEffect(() => {
    if (!supabaseClient) {
      console.warn("Supabase client is not initialized")
      return
    }

    const channel = supabaseClient.channel("tracking")

    channel
      .on("presence", { event: "sync" }, () => {
        const state: any = channel.presenceState()
        console.log(state)
        for (const user in state) {
          dispatch(
            onOnline({
              members: [{ id: state[user][0].member.userId }],
            }),
          )
        }
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({
            member: { userId },
          })
        }
      })
    return () => {
      channel.unsubscribe()
    }
  }, [userId, dispatch])
}

export const useSearch = (search: "SCHOOLS" | "POSTS") => {
  const [query, setQuery] = useState<string>("")
  const [debounce, setDebounce] = useState<string>("")
  const dispatch: AppDispatch = useDispatch()

  const onSearchQuery = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value)
  }

  useEffect(() => {
    const delayInputTimeoutId = setTimeout(() => {
      setDebounce(query)
    }, 1000)
    return () => clearTimeout(delayInputTimeoutId)
  }, [query])

  const { refetch, data, isFetched, isFetching } = useQuery({
    queryKey: ["search-data", debounce],
    queryFn: async (context: QueryFunctionContext) => {
      if (search === "SCHOOLS") {
        const schools = await onSearchSchools(
          search,
          context.queryKey[1] as string,
        )
        return schools
      }
      if (search === "POSTS") {
        const posts = await onSearchSchools(
          search,
          context.queryKey[1] as string,
        )
        return posts
      }
    },
    enabled: false,
  })

  useEffect(() => {
    if (isFetching) {
      dispatch(
        onSearch({
          isSearching: true,
          data: [],
          debounce,
        }),
      )
    }
    if (isFetched) {
      dispatch(
        onSearch({
          isSearching: false,
          status: data?.status as number,
          data: data?.schools?.map((school: any) => ({
            ...school,
            createdAt: school.createdAt || new Date(),
            htmlDescription: school.htmlDescription || null,
            userId: school.userId || "",
            privacy: school.privacy || "PRIVATE",
            jsonDescription: school.jsonDescription || null,
            gallery: school.gallery || []
          })) || [],
          debounce,
        }),
      )
    }
  }, [isFetching, isFetched, data, debounce, dispatch])

  useEffect(() => {
    if (debounce) refetch()
    if (!debounce) dispatch(onClearSearch())
  }, [debounce, refetch, dispatch])

  return { query, onSearchQuery }
}

export const useSchoolSettings = (schoolId: string) => {
  const router = useRouter()
  const [data, setData] = useState<any>()
  const [previewIcon, setPreviewIcon] = useState<string>()
  const [previewThumbnail, setPreviewThumbnail] = useState<string>()
  const [onJsonDescription, setOnJsonDescription] = useState<any>()
  const [onDescription, setOnDescription] = useState<string>()

  const {
    register,
    setValue,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof SchoolSettingsSchema>>({
    resolver: zodResolver(SchoolSettingsSchema),
  })

  const { data: schoolData } = useQuery({
    queryKey: ["school-settings", schoolId],
    queryFn: async () => {
      const data = await onGetSchoolInfo(schoolId)
      return data
    },
  })

  useEffect(() => {
    setData(schoolData)
  }, [schoolData])

  useEffect(() => {
    const previews = watch(({ thumbnail, icon }) => {
      if (thumbnail && thumbnail[0]) {
        setPreviewThumbnail(URL.createObjectURL(thumbnail[0]))
      }
      if (icon && icon[0]) {
        setPreviewIcon(URL.createObjectURL(icon[0]))
      }
    })
    return () => previews.unsubscribe()
  }, [watch])

  const onSetDescription = () => {
    const JsonContent = JSON.stringify(onJsonDescription)
    setValue("jsondescription", JsonContent)
    setValue("description", onDescription)
  }

  useEffect(() => {
    onSetDescription()
    return () => {
      onSetDescription()
    }
  }, [onJsonDescription, onDescription])

  const { mutate: update, isPending } = useMutation({
    mutationKey: ["school-settings"],
    mutationFn: async (values: z.infer<typeof SchoolSettingsSchema>) => {
      // Handle thumbnail upload
      if (values.thumbnail && values.thumbnail.length > 0) {
        try {
          // Upload to Uploadcare
          const uploaded = await upload.uploadFile(values.thumbnail[0]);
          
          if (!uploaded) {
            return toast("Error", {
              description: "Failed to upload thumbnail image",
            });
          }
          
          // Update school with the Uploadcare UUID
          const updated = await onUpDatedSchoolSettings(
            schoolId,
            "IMAGE",
            uploaded.uuid,
            `/school/${schoolId}/settings`,
          );
          
          if (updated.status !== 200) {
            return toast("Error", {
              description: updated.message || "Failed to update thumbnail",
            });
          }
          
          toast("Success", {
            description: "School thumbnail updated successfully",
          });
        } catch (error) {
          console.error("Error uploading thumbnail:", error);
          return toast("Error", {
            description: "Failed to upload thumbnail image",
          });
        }
      }
      
      // Handle icon upload
      if (values.icon && values.icon.length > 0) {
        try {
          // Upload to Uploadcare
          const uploaded = await upload.uploadFile(values.icon[0]);
          
          if (!uploaded) {
            return toast("Error", {
              description: "Failed to upload icon image",
            });
          }
          
          // Update school with the Uploadcare UUID
          const updated = await onUpDatedSchoolSettings(
            schoolId,
            "ICON",
            uploaded.uuid,
            `/school/${schoolId}/settings`,
          );
          
          if (updated.status !== 200) {
            return toast("Error", {
              description: updated.message || "Failed to update icon",
            });
          }
          
          toast("Success", {
            description: "School icon updated successfully",
          });
        } catch (error) {
          console.error("Error uploading icon:", error);
          return toast("Error", {
            description: "Failed to upload icon image",
          });
        }
      }

      // Handle name update
      if (values.name) {
        const updated = await onUpDatedSchoolSettings(
          schoolId,
          "NAME",
          values.name,
          `/school/${schoolId}/settings`,
        );
        
        if (updated.status !== 200) {
          return toast("Error", {
            description: "Failed to update school name",
          });
        }
        
        toast("Success", {
          description: "School name updated successfully",
        });
      }

      // Handle description update
      if (values.description) {
        const updated = await onUpDatedSchoolSettings(
          schoolId,
          "DESCRIPTION",
          values.description,
          `/school/${schoolId}/settings`,
        );
        
        if (updated.status !== 200) {
          return toast("Error", {
            description: "Failed to update school description",
          });
        }
      }

      // Handle JSON description update
      if (values.jsondescription) {
        const updated = await onUpDatedSchoolSettings(
          schoolId,
          "JSONDESCRIPTION",
          values.jsondescription,
          `/school/${schoolId}/settings`,
        );
        
        if (updated.status !== 200) {
          return toast("Error", {
            description: "Failed to update school JSON description",
          });
        }
      }

      // Handle HTML description update
      if (values.htmldescription) {
        const updated = await onUpDatedSchoolSettings(
          schoolId,
          "HTMLDESCRIPTION",
          values.htmldescription,
          `/school/${schoolId}/settings`,
        );
        
        if (updated.status !== 200) {
          return toast("Error", {
            description: "Failed to update school HTML description",
          });
        }
      }
      
      return toast("Success", {
        description: "School settings updated successfully",
      });
    },
  });

  const onUpdate = handleSubmit(async (values) => update(values));

  // Move the router check into a useEffect to ensure it only runs on the client
  useEffect(() => {
    if (!data?.status && data?.status !== 200) {
      router.push("/school/create")
    }
  }, [data?.status, router])

  return {
    data,
    register,
    errors,
    onUpdate,
    isPending,
    previewIcon,
    previewThumbnail,
    onJsonDescription,
    setOnJsonDescription,
    setOnDescription,
    onDescription,
  }
}

export const useSchoolList = (query: string) => {
  const { data } = useQuery({
    queryKey: [query],
    queryFn: () => onGetExploreSchool(query, 0)
  })
  const dispatch: AppDispatch = useDispatch()
  useLayoutEffect(() => {
    dispatch(onClearList({ data: [] }))
  }, [])
  
  const { schools, status } = data  as {
    schools: SchoolStateProps[]
    status: number
  } || { schools: [], status: 404 }

  return { schools, status }
}

// Create useGroupList as an alias for useSchoolList to fix the TypeError
export const useGroupList = (query: string) => {
  const { schools: groups, status } = useSchoolList(query)
  return { groups, status }
}

export const useExploreSlider = (query: string, paginate: number) => {
  const [onLoadSlider, setOnLoadSlider] = useState<boolean>(false)
  const dispatch: AppDispatch = useDispatch()
  const {data, refetch, isFetching, isFetched, } = useQuery({
    queryKey: ["fetch-school-slides"],
    queryFn: () => onGetExploreSchool(query, paginate | 0),
    enabled: false,
  })

  if (isFetching && data?.status === 200 && data.schools) {
    dispatch(onInfiniteScroll({ data: data.schools }))
  }

  useEffect(() => {
    setOnLoadSlider(true)
    return () => {
      onLoadSlider
    }

  }, [])

  return {refetch, isFetching, isFetched, data, onLoadSlider}
}

export const useSchoolInfo = (schoolId?: string) => {
  const router = useRouter()
  
  const {data} = useQuery({
    queryKey: ["about-school-info"],
    queryFn: () => {
      if (!schoolId) {
        router.push("/explore")
        return Promise.reject("No school ID provided")
      }
      return onGetSchoolInfo(schoolId)
    },
    enabled: !!schoolId
  })

  if (!data) router.push("/explore")

  const {school, status} = data as {status: number; school: SchoolStateProps}

  if (status !== 200) router.push("/explore")

  return {
    school
  }
}


export const useSchoolAbout = (
  description: string | null, 
  jsonDescription: string | null, 
  htmlDescription: string | null, 
  currentMedia: string,
  schoolid: string, 
) => {
  const editor = useRef<HTMLFormElement | null>(null)
  const mediaType = validateURLString(currentMedia || "")
  const [activeMedia, setActionMedia] = useState<
    | {
        url: string | undefined 
        type: string 
      }   
    | undefined
  >(
    mediaType.type === "IMAGE" 
    ? {
      url: currentMedia,
      type: mediaType.type
    }
    : {...mediaType}
  )
  
  // Safely handle JSON parsing
  let jsonContent: JSONContent | undefined;
  try {
    if (jsonDescription) {
      jsonContent = JSON.parse(jsonDescription);
    }
  } catch (error) {
    console.error('Error parsing JSON description:', error);
    jsonContent = undefined;
  }

  const [onJsonDescription, setOnJsonDescription] = useState<JSONContent>(jsonContent || {
    type: "doc",
    content: [{ type: "paragraph", content: [{ type: "text", text: "" }] }]
  })

  const [onDescription, setOnDescription] = useState<string | undefined>(description || undefined)

  const [onHtmlDescription, setOnHtmlDescription] = useState<string | undefined>(htmlDescription || undefined)

  const [onEditDescription, setOnEditDescription] = useState<boolean>(false)

  const{
    setValue, 
    formState: {errors}, 
    handleSubmit, 
  } = useForm<z.infer<typeof SchoolSettingsSchema>>({
    resolver: zodResolver(SchoolSettingsSchema),
  })

  const onEditTextEditor = (event: Event) => {
    if (editor.current) {
      !editor.current.contains(event.target as Node | null) 
      ? setOnEditDescription(true)
      : setOnEditDescription(false)
    }
  }

  useEffect(() => {
    const onSetDescriptions = () => {
      const jsonContent = JSON.stringify(onJsonDescription)
      setValue("jsondescription", jsonContent)
      setValue("description", onDescription)
      setValue("htmldescription", onHtmlDescription)
      
    }
    onSetDescriptions() 
    return () => {
      onSetDescriptions()
    }
  }, [onJsonDescription, onDescription, ])

  useEffect(() => {
    document.addEventListener("click", onEditTextEditor, false) 
    return () => {
      document.removeEventListener("click", onEditTextEditor, false)
    }
  }, [])

  const {mutate, isPending} = useMutation({
    mutationKey: ["about-description"],
    mutationFn: async (values: z.infer<typeof SchoolSettingsSchema>) => {
      if (values.description) {
        const updated = await onUpDatedSchoolSettings(
          schoolid, 
          "DESCRIPTION",
          values.description,
          `/about ${schoolid}`
        )
        if (updated.status !== 200) {
          return toast("Error", {
            description: "Oops! looks like your form is empty",
          })
        }
      }
      if (values.jsondescription) {
        const updated = await onUpDatedSchoolSettings(
          schoolid, 
          "JSONDESCRIPTION",
          values.jsondescription,
          `/about ${schoolid}`
        )
        if (updated.status !== 200) {
          return toast("Error", {
            description: "Oops! looks like your form is empty",
          })
        }
      }
      if (values.htmldescription) {
        const updated = await onUpDatedSchoolSettings(
          schoolid, 
          "HTMLDESCRIPTION",
          values.htmldescription,
          `/about ${schoolid}`
        )
        if (updated.status !== 200) {
          return toast("Error", {
            description: "Oops! looks like your form is empty",
          })
        }
      }
      if (
        !values.description &&
        !values.jsondescription &&
        !values.htmldescription
      ) {
        return toast("Error", {
          description: "Oops! looks like your form is empty",
        })
      }
      return toast("Success", {
        description: "School data updated",
      })
    }
  })

  const onSetActiveMedia = (media: {url: string | undefined, type: string}) => {
    setActionMedia(media)
  }

  const onUpdateDescription = handleSubmit(async (values) => mutate(values))

  return {
    onUpdateDescription, 
    isPending, 
    errors, 
    onJsonDescription, 
    setOnJsonDescription, 
    onDescription, 
    setOnDescription, 
    onHtmlDescription, 
    setOnHtmlDescription, 
    onEditDescription, 
    setOnEditDescription, 
    editor, 
    activeMedia, 
    onSetActiveMedia, 
  }
}

export const useMediaGallery = (schoolId: string) => {
  const {
    register,
    formState: { errors },
    handleSubmit,
  } = useForm<z.infer<typeof UpdateGallerySchema>>({
    resolver: zodResolver(UpdateGallerySchema),
  });

  const { mutate, isPending } = useMutation({
    mutationKey: ["update-gallery"],
    mutationFn: async (values: z.infer<typeof UpdateGallerySchema>) => {
      // Handle video URL uploads
      if (values.videourl) {
        const update = await onUpdateSchoolGallery(
          schoolId,
          values.videourl
        );
        
        if (update && update.status !== 200) {
          return toast("Error", {
            description: update?.message || "Failed to update gallery with video",
          });
        }
      }
      
      // Handle image uploads to Uploadcare
      if (values.image && values.image.length) {
        let successCount = 0;
        const totalFiles = values.image.length;
        
        for (let i = 0; i < totalFiles; i++) {
          try {
            // Upload to Uploadcare
            const uploaded = await upload.uploadFile(values.image[i]);
            
            if (!uploaded) {
              toast("Error", {
                description: `Failed to upload image ${i + 1}`,
              });
              continue;
            }
            
            // Update gallery with the Uploadcare UUID
            const update = await onUpdateSchoolGallery(
              schoolId,
              uploaded.uuid
            );
            
            if (update?.status !== 200) {
              toast("Error", {
                description: `Failed to update gallery: ${update?.message || "Unknown error"}`,
              });
              continue;
            }
            
            successCount++;
          } catch (error) {
            console.error(`Error uploading image ${i + 1}:`, error);
            toast("Error", {
              description: `Error uploading image ${i + 1}`,
            });
          }
        }
        
        if (successCount > 0) {
          toast("Success", {
            description: `Successfully uploaded ${successCount} of ${totalFiles} images`,
          });
        }
        
        if (successCount === 0) {
          return toast("Error", {
            description: "Failed to upload any images. Please try again.",
          });
        }
      }
      
      return toast("Success", {
        description: "School gallery updated",
      });
    },
  });

  const onUpdateGallery = handleSubmit(async (values) => mutate(values));

  return {
    register,
    errors,
    onUpdateGallery,
    isPending,
  };
};


