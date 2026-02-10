# Đồng bộ dự án lên GitHub

## Đã làm
- `git init` trong thư mục dự án
- `git add .` và `git commit` (branch `master`)

## Bạn cần làm

### 1. Tạo repository trên GitHub
- Vào https://github.com/new
- **Repository name:** ví dụ `paradise-nail-studio` hoặc `rork-paradusenew`
- Chọn **Public**, **không** tick "Add a README" (để repo trống)
- Bấm **Create repository**

### 2. Thêm remote và push (trong terminal, tại thư mục dự án)

Thay `USERNAME` và `REPO` bằng tên GitHub và tên repo của bạn:

```bash
cd c:\PW-code\rork-paradusenew-main

git remote add origin https://github.com/USERNAME/REPO.git

git branch -M main
git push -u origin main
```

Nếu bạn muốn giữ tên nhánh `master`:

```bash
git remote add origin https://github.com/USERNAME/REPO.git
git push -u origin master
```

### 3. Lần sau khi sửa code
```bash
git add .
git commit -m "Mô tả thay đổi"
git push
```

**Lưu ý:** File `.env` không được commit (đã có trong `.gitignore`). Chỉ có `.env.example` được đẩy lên.
