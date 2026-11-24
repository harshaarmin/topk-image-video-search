import React from 'react';

/**
 * TopK's single icon contract. The glyphs come from Google's Material Symbols
 * Rounded font; keeping the adapter API compatible with lucide keeps feature
 * code focused on behavior while the visual system stays centralized.
 */
export interface MaterialIconProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: number | string;
  strokeWidth?: number;
  absoluteStrokeWidth?: boolean;
}

const glyphs: Record<string, string> = {
  Activity: 'monitoring',
  AlertCircle: 'error',
  ArrowLeft: 'arrow_back',
  ArrowRight: 'arrow_forward',
  ArrowUpDown: 'swap_vert',
  ArrowUpRight: 'north_east',
  Calendar: 'calendar_month',
  Camera: 'photo_camera',
  Check: 'check',
  CheckCircle2: 'check_circle',
  ChevronDown: 'expand_more',
  ChevronLeft: 'chevron_left',
  ChevronRight: 'chevron_right',
  ChevronUp: 'expand_less',
  Clock: 'schedule',
  Copy: 'content_copy',
  Cpu: 'memory',
  Database: 'database',
  Download: 'download',
  Edit3: 'edit',
  Eye: 'visibility',
  FileCode: 'code',
  FileText: 'description',
  FileSpreadsheet: 'table_view',
  Filter: 'filter_alt',
  Film: 'movie',
  Folder: 'folder',
  FolderPlus: 'create_new_folder',
  GripVertical: 'drag_indicator',
  HardDrive: 'hard_drive',
  Heart: 'favorite',
  Image: 'image',
  Info: 'info',
  Layers: 'layers',
  LayoutGrid: 'grid_view',
  Link: 'link',
  List: 'view_list',
  Maximize: 'fullscreen',
  Minimize: 'fullscreen_exit',
  Menu: 'menu',
  MoreHorizontal: 'more_horiz',
  Pause: 'pause',
  Play: 'play_arrow',
  Plus: 'add',
  RotateCcw: 'refresh',
  RotateCw: 'rotate_right',
  Search: 'search',
  Server: 'dns',
  Settings: 'settings',
  Share2: 'share',
  Sliders: 'tune',
  SlidersHorizontal: 'tune',
  Sparkles: 'auto_awesome',
  Tag: 'sell',
  Trash2: 'delete',
  Upload: 'upload',
  UploadCloud: 'cloud_upload',
  User: 'person',
  UserX: 'person_off',
  Volume2: 'volume_up',
  VolumeX: 'volume_off',
  X: 'close',
  Zap: 'bolt',
};

function createIcon(componentName: string) {
  const Icon = React.forwardRef<HTMLSpanElement, MaterialIconProps>(function MaterialIcon(
    { className, size, style, ...props },
    ref,
  ) {
    return (
      <span
        ref={ref}
        aria-hidden={props['aria-label'] ? undefined : true}
        className={`material-symbols-rounded ${className ?? ''}`.trim()}
        style={{ ...(size !== undefined ? { fontSize: size } : {}), ...style }}
        {...props}
      >
        {glyphs[componentName] ?? 'help'}
      </span>
    );
  });

  Icon.displayName = componentName;
  return Icon;
}

export const Activity = createIcon('Activity');
export const AlertCircle = createIcon('AlertCircle');
export const ArrowLeft = createIcon('ArrowLeft');
export const ArrowRight = createIcon('ArrowRight');
export const ArrowUpDown = createIcon('ArrowUpDown');
export const ArrowUpRight = createIcon('ArrowUpRight');
export const Calendar = createIcon('Calendar');
export const Camera = createIcon('Camera');
export const Check = createIcon('Check');
export const CheckCircle2 = createIcon('CheckCircle2');
export const ChevronDown = createIcon('ChevronDown');
export const ChevronLeft = createIcon('ChevronLeft');
export const ChevronRight = createIcon('ChevronRight');
export const ChevronUp = createIcon('ChevronUp');
export const Clock = createIcon('Clock');
export const Copy = createIcon('Copy');
export const Cpu = createIcon('Cpu');
export const Database = createIcon('Database');
export const Download = createIcon('Download');
export const Edit3 = createIcon('Edit3');
export const Eye = createIcon('Eye');
export const FileCode = createIcon('FileCode');
export const FileText = createIcon('FileText');
export const FileSpreadsheet = createIcon('FileSpreadsheet');
export const Filter = createIcon('Filter');
export const Film = createIcon('Film');
export const Folder = createIcon('Folder');
export const FolderPlus = createIcon('FolderPlus');
export const GripVertical = createIcon('GripVertical');
export const HardDrive = createIcon('HardDrive');
export const Heart = createIcon('Heart');
export const Image = createIcon('Image');
export const Info = createIcon('Info');
export const Layers = createIcon('Layers');
export const LayoutGrid = createIcon('LayoutGrid');
export const Link = createIcon('Link');
export const List = createIcon('List');
export const Maximize = createIcon('Maximize');
export const Minimize = createIcon('Minimize');
export const Menu = createIcon('Menu');
export const MoreHorizontal = createIcon('MoreHorizontal');
export const Pause = createIcon('Pause');
export const Play = createIcon('Play');
export const Plus = createIcon('Plus');
export const RotateCcw = createIcon('RotateCcw');
export const RotateCw = createIcon('RotateCw');
export const Search = createIcon('Search');
export const Server = createIcon('Server');
export const Settings = createIcon('Settings');
export const Share2 = createIcon('Share2');
export const Sliders = createIcon('Sliders');
export const SlidersHorizontal = createIcon('SlidersHorizontal');
export const Sparkles = createIcon('Sparkles');
export const Tag = createIcon('Tag');
export const Trash2 = createIcon('Trash2');
export const Upload = createIcon('Upload');
export const UploadCloud = createIcon('UploadCloud');
export const User = createIcon('User');
export const UserX = createIcon('UserX');
export const Volume2 = createIcon('Volume2');
export const VolumeX = createIcon('VolumeX');
export const X = createIcon('X');
export const Zap = createIcon('Zap');
