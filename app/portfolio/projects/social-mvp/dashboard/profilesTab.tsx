import React, { useState, useEffect, useRef } from "react";
import { Edit, UserPlus, Check, LogOut, Camera, Settings } from "lucide-react";
import { supabase } from "@/lib/supabase";
import imageCompression from 'browser-image-compression';
import { useRouter } from "next/navigation"; // Next.js App Router

interface ProfilesTabProps {
  onSignOut: () => void;
  isMobile: boolean;
  user: any;
}

export default function ProfilesTab({ onSignOut, isMobile, user }: ProfilesTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [rowsData, setRowsData] = useState([
    { label: "Profile Photo", value: null as string | null, isPhoto: true, editing: false, field: "avatar_url" },
    { label: "Name", value: "", editing: false, field: "display_name" },
    { label: "Bio", value: "", editing: false, field: "bio" },
    { label: "Phone", value: "", editing: false, field: "phone" },
    { label: "Email", value: "", editing: false, field: "username" },
  ]);
  const router = useRouter();


  // Fetch profile data on mount
  useEffect(() => {
    if (!user) return;

    const fetchProfile = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("profiles")
        .select("display_name, bio, phone, username, avatar_url")
        .eq("id", user.id)
        .single();

      if (error) {
        console.error("Error fetching profile:", error);
        setLoading(false);
        return;
      }

      if (data) {
        setRowsData((prev) =>
          prev.map((row) => {
            if (row.field === "display_name") return { ...row, value: data.display_name || "" };
            if (row.field === "bio") return { ...row, value: data.bio || "" };
            if (row.field === "phone") return { ...row, value: data.phone || "" };
            if (row.field === "username") return { ...row, value: data.username || user.email || "" };
            if (row.field === "avatar_url") return { ...row, value: data.avatar_url || null };
            return row;
          })
        );
      }
      setLoading(false);
    };

    fetchProfile();
  }, [user]);

  const containerStyle: React.CSSProperties = {
    position: "relative",
    width: "100%",
    minHeight: "100%",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: isMobile ? "16px" : "28px",
    paddingBottom: "100px",
    fontFamily: "var(--font-geist-sans), Inter, system-ui, sans-serif",
    gap: "14px",
    boxSizing: "border-box",
    background: "transparent",
  };

  const avatarUrl = rowsData.find((r) => r.field === "avatar_url")?.value;

  const backgroundStyle: React.CSSProperties = {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100vh",
    backgroundImage: avatarUrl
      ? `linear-gradient(to bottom, rgba(2, 6, 23, 0.35) 0%, rgba(2, 6, 23, 0.85) 65%, #020617 100%), url('${avatarUrl}')`
      : "radial-gradient(circle at top, rgba(59, 130, 246, 0.18), transparent 60%)",
    backgroundColor: "#020617",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    zIndex: 0,
  };

  const glassRow: React.CSSProperties = {
    width: isMobile ? "100%" : "min(100%, 720px)",
    maxWidth: "720px",
    padding: isMobile ? "14px 16px" : "16px 22px",
    borderRadius: "18px",
    background:
      "linear-gradient(135deg, rgba(15, 23, 42, 0.72), rgba(30, 41, 59, 0.55))",
    backdropFilter: "blur(18px)",
    WebkitBackdropFilter: "blur(18px)",
    border: "1px solid rgba(255, 255, 255, 0.14)",
    boxShadow: "0 12px 30px rgba(0, 0, 0, 0.28)",
    color: "#f8fafc",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    position: "relative",
  };

  const firstRowExtraMargin: React.CSSProperties = { marginTop: isMobile ? "22vh" : "28vh" };
  const labelStyle: React.CSSProperties = { marginLeft: "5px", fontSize: "0.9rem", opacity: 0.8 };
  const contentStyle: React.CSSProperties = { fontWeight: "bold", fontSize: "1rem" };
  const valueContainerStyle: React.CSSProperties = {
    paddingRight: "50px",
    width: "100%",
    boxSizing: "border-box",
  };
  const iconBoxStyle: React.CSSProperties = {
  position: "absolute",
  top: "50%",
  right: "15px",
  transform: "translateY(-50%)",
};

  const profilePhotoStyle: React.CSSProperties = {
    width: "100%",
    height: "120px",
    borderRadius: "15px",
    backgroundImage: avatarUrl ? `url('${avatarUrl}')` : "none",
    backgroundColor: avatarUrl ? "transparent" : "#1E293B",
    backgroundSize: "contain",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  };

  // Handlers
  const handleEditClick = (index: number) => {
    // Email (username) is not editable
    if (rowsData[index].field === "username") return;
    setRowsData((prev) =>
      prev.map((row, i) =>
        i === index ? { ...row, editing: true } : row
      )
    );
  };

  const handleChange = (index: number, newValue: string) => {
    setRowsData((prev) =>
      prev.map((row, i) =>
        i === index ? { ...row, value: newValue } : row
      )
    );
  };

  const handleSaveClick = async (index: number) => {
    const row = rowsData[index];
    if (!user || row.field === "username") return;

    setSaving(true);
    const updateData: Record<string, string> = {};
    updateData[row.field] = row.value || "";

    const { error } = await supabase
      .from("profiles")
      .update(updateData)
      .eq("id", user.id);

    if (error) {
      console.error("Error saving profile:", error);
    }

    setRowsData((prev) =>
      prev.map((r, i) =>
        i === index ? { ...r, editing: false } : r
      )
    );
    setSaving(false);
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    const MAX_FILE_SIZE = 60 * 1024; // 60KB
    const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

    if (!ALLOWED_TYPES.includes(file.type)) {
      alert('Only JPG, PNG or WEBP images are allowed.');
      return;
    }

    setUploading(true);
    let finalFile = file;

    try {
      if (file.size > MAX_FILE_SIZE) {
        const options = {
          maxSizeMB: MAX_FILE_SIZE / 1024 / 1024,
          maxWidthOrHeight: 1024,
          useWebWorker: true,
          fileType: 'image/webp',
        };
        finalFile = await imageCompression(file, options);
        if (finalFile.size > MAX_FILE_SIZE) {
          alert('Image is too large even after compression.');
          setUploading(false);
          return;
        }
      } else {
        finalFile = await imageCompression(file, {
          maxSizeMB: MAX_FILE_SIZE / 1024 / 1024,
          useWebWorker: true,
          fileType: 'image/webp',
        });
      }

      // Upload to Storage
      const fileName = `${user.id}/avatar_${Date.now()}.webp`;
      const { error: uploadError } = await supabase.storage
        .from('post-images') // Re-using post-images bucket or you might have a dedicated avatars bucket
        .upload(fileName, finalFile, {
          cacheControl: '3600',
          upsert: true,
          contentType: 'image/webp',
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('post-images')
        .getPublicUrl(fileName);

      // Update Database
      const { error: dbError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id);

      if (dbError) throw dbError;

      // Update Local State
      setRowsData((prev) =>
        prev.map((row) =>
          row.field === 'avatar_url' ? { ...row, value: publicUrl } : row
        )
      );

    } catch (err: any) {
      console.error('Upload Error:', err);
      alert(`Failed to upload photo: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#020617" }}>
        <div style={{ color: "#94A3B8", fontSize: "14px" }}>Loading profile...</div>
      </div>
    );
  }

  // Filter out photo row and non-photo rows for rendering
  const editableRows = rowsData.filter((row) => !row.isPhoto);

  const goToSettings = () => {
    // Pass isMobile as query param if you want
    router.push(`/portfolio/projects/social-mvp/settings?isMobile=${isMobile}`);
  };
  
  return (
    <>
      <div style={backgroundStyle}></div>

      <div style={containerStyle}>
        {isMobile ? (
          <>
            {rowsData.map((row, index) => {
              if (row.isPhoto) {
                return (
                  <div
                    key={index}
                    style={{ ...glassRow, ...firstRowExtraMargin }}
                  >
                    <span style={labelStyle}>{row.label}</span>
                    <div style={profilePhotoStyle}>
                      {uploading && (
                        <div style={{
                          position: 'absolute',
                          inset: 0,
                          backgroundColor: 'rgba(0,0,0,0.5)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderRadius: '15px'
                        }}>
                          <div className="spinner" style={{ width: '20px', height: '20px', border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                        </div>
                      )}
                    </div>
                    <div className="iconBox"  style={iconBoxStyle} onClick={() => fileInputRef.current?.click()}>
                      <Camera size={16} color="#1E293B" />
                    </div>
                  </div>
                );
              }

              return (
                <div key={index} style={glassRow}>
                  <span style={labelStyle}>{row.label}</span>

                  <div style={valueContainerStyle}>
                    {row.editing ? (
                      <input
                        autoFocus
                        type="text"
                        value={row.value as string}
                        onChange={(e) =>
                          handleChange(index, e.target.value)
                        }
                        style={{
                          fontWeight: "bold",
                          fontSize: "1rem",
                          padding: "5px",
                          borderRadius: "8px",
                          border: "1px solid rgba(255,255,255,0.3)",
                          background: "rgba(255,255,255,0.15)",
                          color: "#fff",
                          outline: "none",
                          width: "100%",
                          boxSizing: "border-box",
                        }}
                      />
                    ) : (
                      <span style={contentStyle}>{row.value || "(not set)"}</span>
                    )}
                  </div>

                  {row.field !== "username" && (
                    <div className="iconBox" 
                      style={iconBoxStyle}
                      onClick={() =>
                        row.editing
                          ? handleSaveClick(index)
                          : handleEditClick(index)
                      }
                    >
                      {row.editing ? (
                        <Check size={20} color="var(--accent)" />
                      ) : (
                        <Edit size={16} color="#1E293B" />
                      )}
                    </div>
                  )}
                </div>
              );
            })}

			{/* SETTINGS BUTTON (Mobile) */}
            <div
			className="effect"
              style={{
                ...glassRow,
                marginTop: "20px",
                cursor: "pointer",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexDirection: "row",
                gap: "10px",
                background: "var(--accent)", // primary blue
              }}
              onClick={goToSettings}
            >
              <Edit size={18} color="#fff" />
              <span style={{ fontWeight: "bold", color: "#fff" }}>
                Settings
              </span>
            </div>

            {/* MOBILE LOGOUT */}
            <div
			className="effect"
              style={{
                ...glassRow,
                marginTop: "30px",
                marginBottom: "40px",
                cursor: "pointer",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexDirection: "row",
                gap: "10px",
              }}
              onClick={onSignOut}
            >
              <LogOut size={18} color="#ff4d4f" />
              <span style={{ fontWeight: "bold", color: "#ff4d4f" }}>
                Logout
              </span>
            </div>
          </>
        ) : (
          <div
            style={{
              width: "100%",
              maxWidth: "1100px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            {/* 20% Top Space */}
            <div style={{ height: "20vh" }} />

            {/* PHOTO CENTERED */}
            {rowsData
              .filter((row) => row.isPhoto)
              .map((row, index) => (
                <div
                  key={index}
                  style={{
                    ...glassRow,
                    width: "300px",
                    marginBottom: "60px",
                  }}
                >
                  <span style={labelStyle}>{row.label}</span>
                  <div style={{ ...profilePhotoStyle, position: 'relative' }}>
                    {uploading && (
                      <div style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '15px'
                      }}>
                        <div style={{ width: '30px', height: '30px', border: '3px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                      </div>
                    )}
                  </div>
                  <div className="iconBox" style={iconBoxStyle} onClick={() => fileInputRef.current?.click()}>
                    <Camera size={16} color="#1E293B" />
                  </div>
                </div>
              ))}

            {/* TWO COLUMN FIELDS */}
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                paddingLeft: "170px",
                paddingRight: "100px",
                columnGap: "0px",
                rowGap: "25px",
              }}
            >
              {editableRows.map((row, index) => {
                // Find the actual index in rowsData for handlers
                const actualIndex = rowsData.findIndex((r) => r.field === row.field);
                return (
                  <div key={index} style={glassRow}>
                    <span style={labelStyle}>{row.label}</span>

                    <div style={valueContainerStyle}>
                      {row.editing ? (
                        <input
                          autoFocus
                          type="text"
                          value={row.value as string}
                          onChange={(e) =>
                            handleChange(actualIndex, e.target.value)
                          }
                          style={{
                            fontWeight: "bold",
                            fontSize: "1rem",
                            padding: "5px",
                            borderRadius: "8px",
                            border: "1px solid rgba(255,255,255,0.3)",
                            background: "rgba(255,255,255,0.15)",
                            color: "#fff",
                            outline: "none",
                            width: "100%",
                            boxSizing: "border-box",
                          }}
                        />
                      ) : (
                        <span style={contentStyle}>{row.value || "(not set)"}</span>
                      )}
                    </div>

                    {row.field !== "username" && (
                      <div
					  className="iconBox" 
                        style={iconBoxStyle}
                        onClick={() =>
                          row.editing
                            ? handleSaveClick(actualIndex)
                            : handleEditClick(actualIndex)
                        }
                      >
                        {row.editing ? (
                          <Check size={20} color="var(--accent)" />
                        ) : (
                          <Edit size={16} color="#1E293B" />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>


{/* SETTINGS BUTTON (Desktop) */}
            <div
			className="effect"
              style={{
                ...glassRow,
                width: "280px",
                marginTop: "50px",
                cursor: "pointer",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexDirection: "row",
                gap: "10px",
                background: "var(--accent)", // primary blue
              }}
              onClick={goToSettings}
            >
              <Edit size={18} color="#fff" />
              <span style={{ fontWeight: "bold", color: "#fff" }}>
                Settings
              </span>
            </div>


            {/* LOGOUT CENTERED BELOW */}
            <div
			className="effect"
              style={{
                ...glassRow,
                width: "280px",
                marginTop: "20px",
                cursor: "pointer",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexDirection: "row",
                gap: "10px",
              }}
              onClick={onSignOut}
            >
              <LogOut size={18} color="#ff4d4f" />
              <span style={{ fontWeight: "bold", color: "#ff4d4f" }}>
                Logout
              </span>
            </div>

            <div style={{ height: "10vh" }} />
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={handleImageSelect}
        />
        <style>{`
		.iconBox {
  width: 35px;
  height: 35px;
  border-radius: 10px;

  display: flex;
  justify-content: center;
  align-items: center;

  cursor: pointer;

  /* Glass look */
  background: linear-gradient(
    to bottom,
    rgba(255,255,255,0.3),
    rgba(255,255,255,0.15)
  );
  backdrop-filter: blur(10px);

  /* Normal state */
  box-shadow: 0 6px 16px rgba(0,0,0,0.3);

  /* Smooth animation */
  transition: all 0.2s ease;
}

/* Hover */
.iconBox:hover {
  opacity: 0.75;
}

/* Pressed */
.iconBox:active {
  transform: translateY(-50%) scale(0.9);
  box-shadow: 0 2px 6px rgba(0,0,0,0.15);
  filter: brightness(0.9);
}

.effect{
  box-shadow: 0 6px 16px rgba(0,0,0,0.3);
  transition: all 0.2s ease;
}
.effect:hover{
  opacity: 0.85;
}
.effect:active{
  transform: scale(0.9);
  box-shadow: 0 2px 6px rgba(0,0,0,0.15);
  filter: brightness(0.9);
}
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </>
  );
}
