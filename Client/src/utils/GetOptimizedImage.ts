export const getOptimizedImage = (
  url:string,
  {
    width = 600,
  } = {}
) => {
  if (!url?.includes("/upload/")) return url;

  return url.replace(
    "/upload/",
    `/upload/f_auto,q_auto,w_${width},h_${width},c_fit/`
  );
};