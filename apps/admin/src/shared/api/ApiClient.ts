/** What both HTTP clients offer, so one API function serves the server prefetch and the browser. */
export type ApiClient = {
  get<ResponseBody>(path: string): Promise<ResponseBody>;
  post<ResponseBody>(path: string, body?: unknown): Promise<ResponseBody>;
  put<ResponseBody>(path: string, body?: unknown): Promise<ResponseBody>;
  patch<ResponseBody>(path: string, body?: unknown): Promise<ResponseBody>;
  delete<ResponseBody>(path: string): Promise<ResponseBody>;
};
