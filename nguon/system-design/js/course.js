/* Thứ tự khóa học. Mỗi dòng bài: 'id' nếu đã có trong lessons.js, 'id|Tên bài' nếu chưa có.
   Viết xong bài có đúng id đó trong lessons.js là menu tự mở bài. */
window.COURSE=[
['Nền tảng',['request','latency','uoc-luong|Ước lượng nhanh trên giấy'],'Khóa System Design','Từ một request tới cả hệ thống lớn, kèm câu hỏi phỏng vấn.'],
['Mở rộng',['scale','lb','stateless|Server không giữ trạng thái','cache','cdn|CDN: đưa nội dung tới gần khách']],
['Dữ liệu và lưu trữ',['sqlnosql|Chọn SQL hay NoSQL','index','engine|Database lưu dữ liệu thế nào','replica','shard','hashring|Consistent hashing','uid|Sinh ID không trùng','cap','consensus|Bầu leader và đồng thuận','lock','files|Lưu file và ảnh']],
['Giao tiếp',['api|REST, RPC và GraphQL','queue','kafka','realtime|Cập nhật thời gian thực']],
['Độ tin cậy',['failover|Dự phòng và chuyển đổi khi hỏng','ratelimit','retry','observe']],
['Kiến trúc',['micro','discovery|Service discovery','saga','stream|Xử lý theo lô và theo luồng']],
['Bảo mật',['jwt','authz|Phân quyền','crypto|Mã hóa và quản lý secret']],
['Phát hành',['testing|Kiểm thử','cicd|CI/CD và cách deploy']],
['Thiết kế trọn bài',['hldlld|Thiết kế tổng thể và chi tiết','shorturl','feed|Thiết kế bảng tin','chat|Thiết kế ứng dụng chat']],
['Bài thêm của mình',['idem','breaker','flashsale']],
/* Phần tử thứ ba, thứ tư của thư mục: tên và mô tả khóa bắt đầu từ thư mục này. Nội dung khóa Git ở git.js */
['Git căn bản',['git-khu','git-commit','git-nhanh'],'Khóa Git','Từ commit đầu tiên tới cứu commit đã mất và phát hành.'],
['Git làm việc nhóm',['git-remote','git-merge','git-pr']],
['Hoàn tác và phát hành',['git-undo','git-cuu','git-release']],
];
{const co=Object.fromEntries(LESSONS.map(l=>[l.id,l])),ds=[];window.GROUPS=COURSE.map(c=>c[0]);
COURSE.forEach(([,b],g)=>b.forEach(t=>{const[id,name]=t.split('|'),l=co[id]||{id,name};l.g=g;delete co[id];ds.push(l)}));
Object.values(co).forEach(l=>{l.g=GROUPS.indexOf('Bài thêm của mình');ds.push(l)}); // bài quên khai báo thì xếp vào thư mục cuối
window.LESSONS=ds}
/* Bài cùng chủ đề ở khóa gốc, để mở ra đối chiếu */
{const G='request:request-lifecycle latency:latency-throughput uoc-luong:napkin-math scale:vertical-horizontal lb:load-balancing stateless:stateless cache:caching cdn:cdn sqlnosql:sql-nosql index:indexes engine:storage-engines replica:replication shard:sharding hashring:consistent-hashing uid:unique-ids cap:cap consensus:consensus lock:transactions files:files api:apis queue:queues kafka:pubsub realtime:realtime failover:redundancy ratelimit:rate-limiting retry:timeouts-retries observe:observability micro:microservices discovery:service-discovery saga:sagas stream:batch-stream jwt:authentication authz:authorization crypto:encryption testing:testing cicd:cicd hldlld:hld-lld shorturl:design-url-shortener feed:design-news-feed chat:design-chat';
G.split(' ').forEach(t=>{const[a,b]=t.split(':'),l=LESSONS.find(x=>x.id==a);if(l)l.goc='https://designed-to-scale.vercel.app/#/'+b+'/1'})}
