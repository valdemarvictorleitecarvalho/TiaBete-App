export interface ProfileGeneralProps {
    /** Defers the upload to the caller; see `useProfileAvatar`. */
    onFileSelect?: (file: File) => void; 
}