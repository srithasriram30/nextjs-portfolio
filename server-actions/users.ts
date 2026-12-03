import { createSupabaseClient } from "@/config/supabase-config";
import { ContactUsQuery, IUser } from "@/interfaces";
import { refreshPortfolio } from "@/server-actions/portfolio";

// Expire the public portfolio cache after a save. A failure here must not
// turn a successful save into an error, so it is logged and ignored.
const refreshPublicPortfolio = async (userId: number) => {
  try {
    await refreshPortfolio(userId);
  } catch (error) {
    console.error("Could not refresh the public portfolio:", error);
  }
};

// The Supabase column is "education", but the app uses IUser.educations.
// Every profile row returned to the client goes through this mapper.
type UserRow = Omit<IUser, "educations"> & { education: IUser["educations"] | null };

const toUser = ({ education, ...row }: UserRow): IUser => ({
  ...row,
  educations: education ?? [],
});

export const registerUser = async (payload: Partial<IUser>) => {
  try {
    const supabase = createSupabaseClient();

    const authResponse = await supabase.auth.signUp({
      email: payload.email!,
      password: payload.password!,
      phone: payload.phone!,
    });

    if (authResponse.error) {
      throw new Error(authResponse.error.message);
    }

    const dbResponse = await supabase.from("portfolio_users").insert({
      email: payload.email,
      name: payload.name,
      phone: payload.phone,
    });

    if (dbResponse.error) {
      throw new Error(dbResponse.error.message);
    }

    return {
      success: true,
      data: authResponse.data.user,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "An unknown error occurred",
    };
  }
};

export const loginUser = async (payload: {
  email: string;
  password: string;
}) => {
  try {
    const supabase = createSupabaseClient();

    const authResponse = await supabase.auth.signInWithPassword({
      email: payload.email,
      password: payload.password,
    });

    if (authResponse.error) {
      throw new Error(authResponse.error.message);
    }

    const { data: userProfile } = await supabase
      .from("portfolio_users")
      .select("*")
      .eq("email", payload.email)
      .single();

    if (!userProfile) {
      throw new Error("User profile not found");
    }

    return {
      success: true,
      data: toUser(userProfile),
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "An unknown error occurred",
    };
  }
};

export const getCurrentUser = async () => {
  try {
    const supabase = createSupabaseClient();

    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user?.email) {
      throw new Error(error?.message ?? "No active session");
    }

    const { data: userProfile } = await supabase
      .from("portfolio_users")
      .select("*")
      .eq("email", data.user.email)
      .single();

    if (!userProfile) {
      throw new Error("User profile not found");
    }

    return {
      success: true,
      data: toUser(userProfile),
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "An unknown error occurred",
    };
  }
};

const PORTFOLIO_BUCKET = "portfolio";
const PUBLIC_URL_MARKER = `/storage/v1/object/public/${PORTFOLIO_BUCKET}/`;

// Turns a public URL from the portfolio bucket back into its storage path,
// or returns null for URLs that don't point into the bucket.
const getStoragePath = (publicUrl: string) => {
  const index = publicUrl.indexOf(PUBLIC_URL_MARKER);
  if (index === -1) return null;
  return decodeURIComponent(publicUrl.slice(index + PUBLIC_URL_MARKER.length));
};

export const updateUserIntro = async (payload: {
  userId: number;
  intro: Omit<IUser["intro"], "hero_image">;
  currentHeroImage: string;
  heroImageFile: File | null;
}) => {
  const supabase = createSupabaseClient();
  let uploadedPath: string | null = null;

  try {
    let heroImage = payload.currentHeroImage;

    if (payload.heroImageFile) {
      const extension = payload.heroImageFile.name.split(".").pop()?.toLowerCase() || "img";
      uploadedPath = `${payload.userId}/hero-${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from(PORTFOLIO_BUCKET)
        .upload(uploadedPath, payload.heroImageFile, {
          contentType: payload.heroImageFile.type,
        });

      if (uploadError) {
        uploadedPath = null;
        throw new Error(uploadError.message);
      }

      heroImage = supabase.storage.from(PORTFOLIO_BUCKET).getPublicUrl(uploadedPath).data.publicUrl;
    }

    const { data: userProfile, error } = await supabase
      .from("portfolio_users")
      .update({ intro: { ...payload.intro, hero_image: heroImage } })
      .eq("id", payload.userId)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    await refreshPublicPortfolio(payload.userId);

    // Only remove the old image once the row points at the new one.
    if (uploadedPath && payload.currentHeroImage) {
      const oldPath = getStoragePath(payload.currentHeroImage);
      if (oldPath && oldPath !== uploadedPath) {
        await supabase.storage.from(PORTFOLIO_BUCKET).remove([oldPath]);
      }
    }

    return {
      success: true,
      data: toUser(userProfile),
    };
  } catch (error) {
    // Don't leave an orphaned upload behind if the row update failed.
    if (uploadedPath) {
      await supabase.storage.from(PORTFOLIO_BUCKET).remove([uploadedPath]);
    }

    return {
      success: false,
      error:
        error instanceof Error ? error.message : "An unknown error occurred",
    };
  }
};

// Replaces the whole experiences array (jsonb) on the user's row.
export const updateUserExperiences = async (payload: {
  userId: number;
  experiences: IUser["experiences"];
}) => {
  try {
    const supabase = createSupabaseClient();

    const { data: userProfile, error } = await supabase
      .from("portfolio_users")
      .update({ experiences: payload.experiences })
      .eq("id", payload.userId)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    await refreshPublicPortfolio(payload.userId);

    return {
      success: true,
      data: toUser(userProfile),
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "An unknown error occurred",
    };
  }
};

// Replaces the whole education array (jsonb column "education") on the user's row.
export const updateUserEducations = async (payload: {
  userId: number;
  educations: IUser["educations"];
}) => {
  try {
    const supabase = createSupabaseClient();

    const { data: userProfile, error } = await supabase
      .from("portfolio_users")
      .update({ education: payload.educations })
      .eq("id", payload.userId)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    await refreshPublicPortfolio(payload.userId);

    return {
      success: true,
      data: toUser(userProfile),
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "An unknown error occurred",
    };
  }
};

// Replaces the whole projects array (jsonb) on the user's row.
export const updateUserProjects = async (payload: {
  userId: number;
  projects: IUser["projects"];
}) => {
  try {
    const supabase = createSupabaseClient();

    const { data: userProfile, error } = await supabase
      .from("portfolio_users")
      .update({ projects: payload.projects })
      .eq("id", payload.userId)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    await refreshPublicPortfolio(payload.userId);

    return {
      success: true,
      data: toUser(userProfile),
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "An unknown error occurred",
    };
  }
};

// Replaces the whole courses array (jsonb) on the user's row.
export const updateUserCourses = async (payload: {
  userId: number;
  courses: IUser["courses"];
}) => {
  try {
    const supabase = createSupabaseClient();

    const { data: userProfile, error } = await supabase
      .from("portfolio_users")
      .update({ courses: payload.courses })
      .eq("id", payload.userId)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    await refreshPublicPortfolio(payload.userId);

    return {
      success: true,
      data: toUser(userProfile),
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "An unknown error occurred",
    };
  }
};

// Replaces the whole skills array (jsonb) on the user's row.
export const updateUserSkills = async (payload: {
  userId: number;
  skills: IUser["skills"];
}) => {
  try {
    const supabase = createSupabaseClient();

    const { data: userProfile, error } = await supabase
      .from("portfolio_users")
      .update({ skills: payload.skills })
      .eq("id", payload.userId)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    await refreshPublicPortfolio(payload.userId);

    return {
      success: true,
      data: toUser(userProfile),
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "An unknown error occurred",
    };
  }
};

const CONTACT_US_TABLE = "portfolio_contact_us_query";

// All contact-us queries sent to this user, newest first.
export const getContactUsQueries = async (userId: number) => {
  try {
    const supabase = createSupabaseClient();

    const { data, error } = await supabase
      .from(CONTACT_US_TABLE)
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return {
      success: true,
      data: (data ?? []) as ContactUsQuery[],
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "An unknown error occurred",
    };
  }
};

// Deletes one query; scoped by user_id so a user can only delete their own.
export const deleteContactUsQuery = async (payload: {
  id: number;
  userId: number;
}) => {
  try {
    const supabase = createSupabaseClient();

    const { data, error } = await supabase
      .from(CONTACT_US_TABLE)
      .delete()
      .eq("id", payload.id)
      .eq("user_id", payload.userId)
      .select("id");

    if (error) {
      throw new Error(error.message);
    }

    // RLS or a stale id can make the delete match nothing without an error.
    if (!data || data.length === 0) {
      throw new Error("Query not found or already deleted");
    }

    return {
      success: true,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "An unknown error occurred",
    };
  }
};

export const logoutUser = async () => {
  try {
    const supabase = createSupabaseClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      throw new Error(error.message);
    }

    return {
      success: true,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "An unknown error occurred",
    };
  }
};
