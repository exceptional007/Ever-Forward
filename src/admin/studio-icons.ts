import {
  LockKeyhole,
  IdCard,
  FolderOpen,
  GalleryHorizontalEnd,
  Layers3,
  Trophy,
  BriefcaseBusiness,
  GraduationCap,
  Award,
  ChartColumn,
} from "lucide-react";
export const icons = {
  login: LockKeyhole,
  profile: IdCard,
  projects: FolderOpen,
  showcase: GalleryHorizontalEnd,
  skillGroups: Layers3,
  achievements: Trophy,
  experiences: BriefcaseBusiness,
  education: GraduationCap,
  certifications: Award,
  stats: ChartColumn,
};
export type ArtKind = keyof typeof icons;
