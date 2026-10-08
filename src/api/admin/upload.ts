import request from '@/utils/request'

/**
 * 通用图片上传接口
 * @param data 包含 file 文件的 FormData 对象
 */
export function uploadImage(data: FormData) {
  return request({
    url: '/admin/upload',
    method: 'post',
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    data
  })
}