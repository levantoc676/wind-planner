/* Dữ liệu hỏi xoáy: `#` câu chính trong bank.js, `-` câu hỏi xoáy => đáp án. Xem README */
window.DEEP=`
# core-0
- \`Integer a = 127, b = 127\` thì \`a == b\` ra gì? Còn 128? => 127 ra \`true\`, 128 ra \`false\`. Java giữ sẵn các \`Integer\` từ -128 tới 127 để dùng chung, ngoài khoảng đó mỗi lần là object mới. Vì vậy luôn so \`Integer\` bằng \`equals()\`.
- \`"a" + "b" == "ab"\` ra gì? => Ra \`true\`, vì hai chuỗi viết sẵn được ghép ngay lúc biên dịch nên cùng nằm trong String Pool. Nếu ghép từ biến thường thì tạo object mới và ra \`false\`.
- So sánh thế nào để không bị \`NullPointerException\`? => Dùng \`Objects.equals(a, b)\`, hoặc đặt hằng số đứng trước: \`"ACTIVE".equals(status)\`. Enum thì so bằng \`==\`, vừa đúng vừa không sợ \`null\`.
# core-1
- Hai object có cùng \`hashCode()\` thì có chắc bằng nhau không? => Không. \`hashCode()\` chỉ có khoảng 4 tỷ giá trị nên trùng là bình thường. Trùng thì \`HashMap\` dùng tiếp \`equals()\` để phân biệt.
- \`hashCode()\` luôn trả về 1 thì sao? => Vẫn đúng quy tắc nhưng rất chậm: mọi key rơi vào một ô, \`get\` phải tìm trong cả đống thay vì tới thẳng ô.
- Sửa field của key sau khi đã \`put\` vào \`HashMap\` thì sao? => \`hashCode\` đổi nên \`get\` tìm sang ô khác, không thấy dữ liệu dù nó vẫn nằm trong map. Vì vậy key nên là object không sửa được.
- JPA entity nên viết \`equals\`/\`hashCode\` theo gì? => Tránh dùng mọi field, vì sẽ kéo cả quan hệ lazy. Hay dùng khóa nghiệp vụ không đổi. Dùng ID thì chú ý lúc chưa lưu ID còn \`null\`; cách phổ biến là so ID khi khác \`null\` và cho \`hashCode\` trả hằng số.
# core-2
- Vì sao số ô của \`HashMap\` luôn là lũy thừa của 2? => Để tính vị trí bằng phép \`hash & (n - 1)\` thay cho chia lấy dư, nhanh hơn. Khi tăng gấp đôi, mỗi phần tử chỉ ở lại chỗ cũ hoặc dời đúng \`n\` ô.
- Nhiều thread cùng \`put\` vào một \`HashMap\` thì hỏng gì? => Mất dữ liệu, \`size\` sai. Java 7 còn có thể lặp vô hạn khi tăng kích thước. Dùng \`ConcurrentHashMap\`.
- Key \`null\` nằm ở đâu? => Ở ô số 0, vì hash của \`null\` được tính là 0. Chỉ có một key \`null\`. \`ConcurrentHashMap\` và \`Hashtable\` thì không cho.
- Biết trước sẽ chứa 1.000 phần tử thì khởi tạo thế nào? => Đặt khoảng \`1000 / 0.75\` để không phải tăng mảng nhiều lần. Từ Java 19 có \`HashMap.newHashMap(1000)\` tự tính giúp.
# core-3
- \`ArrayList\` hết chỗ thì tăng thế nào? => Tạo mảng mới lớn hơn khoảng 1,5 lần rồi copy sang. Biết trước số phần tử thì truyền vào constructor để đỡ copy nhiều lần.
- Chèn vào giữa \`LinkedList\` có thật sự nhanh không? => Bản thân việc nối thì nhanh, nhưng phải đi từng nút tới vị trí đó, vẫn là O(n). Các nút nằm rải rác trong bộ nhớ nên thực tế thường chậm hơn \`ArrayList\`.
- \`Arrays.asList()\` và \`List.of()\` khác nhau thế nào? => \`Arrays.asList()\` cho \`set\` nhưng không cho thêm, xóa, và dính với mảng gốc. \`List.of()\` không sửa được gì và không nhận \`null\`.
# core-4
- \`s.concat("x")\` hay \`s.toUpperCase()\` có đổi \`s\` không? => Không, nó trả về chuỗi mới. Quên gán lại kết quả là lỗi rất hay gặp.
- Vì sao mật khẩu nên để trong \`char[]\` hơn \`String\`? => \`String\` không xóa được, nằm trong bộ nhớ tới khi GC dọn và có thể lộ qua heap dump. \`char[]\` dùng xong ghi đè được ngay.
- \`new String("abc")\` tạo mấy object? => Tối đa hai: một trong String Pool nếu chưa có \`"abc"\`, và một object mới trên heap.
# core-5
- Hai interface có \`default\` method trùng tên, class implements cả hai thì sao? => Lỗi biên dịch, class phải tự viết lại method đó. Muốn gọi bản của một bên thì dùng \`A.super.hello()\`.
- Interface đã có \`default\` method thì còn cần abstract class không? => Vẫn cần khi các lớp con dùng chung field thay đổi được, constructor hoặc method \`protected\`. Interface không giữ được trạng thái.
- Vì sao Java thêm \`default\` method? => Để thêm method vào interface cũ mà không làm hỏng các class đã implements, ví dụ thêm \`stream()\` vào \`Collection\` ở Java 8.
# core-6
- Có overload chỉ bằng cách đổi kiểu trả về được không? => Không, lỗi biên dịch. Lúc gọi, Java chọn method theo tham số chứ không theo kiểu trả về.
- Khi override có được ném exception rộng hơn hay thu hẹp quyền truy cập không? => Không. Checked exception chỉ được bằng hoặc hẹp hơn, quyền truy cập chỉ được bằng hoặc rộng hơn. Kiểu trả về được phép là lớp con.
- Lớp con viết method \`static\` trùng tên với lớp cha thì gọi là gì? => Là hiding, không phải overriding. Gọi bản nào do kiểu khai báo của biến quyết định, không theo object thật.
- \`print(Object)\` và \`print(String)\`, gọi \`print(null)\` thì chạy cái nào? => Chạy \`print(String)\`, vì Java chọn kiểu cụ thể nhất. Có thêm \`print(Integer)\` thì lỗi biên dịch do không biết chọn cái nào.
# core-7
- Viết hàm \`swap(a, b)\` đổi chỗ hai object được không? => Không, vì hàm chỉ đổi hai bản copy của tham chiếu. Muốn được thì phải đổi nội dung bên trong, hoặc truyền mảng, danh sách.
- Truyền \`String\` vào hàm rồi nối thêm chữ, bên ngoài có đổi không? => Không. \`String\` không sửa được nên phép nối tạo object mới, biến bên ngoài vẫn trỏ tới chuỗi cũ.
- Trả thẳng \`List\` trong field ra ngoài có rủi ro gì? => Bên ngoài sửa được dữ liệu bên trong object vì cùng trỏ tới một list. Nên trả \`List.copyOf()\` hoặc \`Collections.unmodifiableList()\`.
# core-8
- Java phát hiện việc sửa khi đang duyệt bằng cách nào? => Collection có biến đếm \`modCount\`, mỗi lần thêm hoặc xóa thì tăng. Iterator nhớ số này, thấy khác là ném lỗi.
- \`ConcurrentHashMap\` duyệt trong lúc bị sửa thì sao? => Không ném lỗi. Iterator của nó có thể thấy hoặc không thấy thay đổi mới, gọi là weakly consistent.
- \`CopyOnWriteArrayList\` hợp khi nào? => Khi đọc rất nhiều, ghi rất ít, ví dụ danh sách listener. Mỗi lần ghi nó copy cả mảng nên ghi nhiều sẽ rất chậm.
# core-9
- Viết \`compareTo\` bằng \`a - b\` có gì sai? => Có thể tràn số khi giá trị rất lớn hoặc âm, cho kết quả ngược. Dùng \`Integer.compare(a, b)\`.
- \`compareTo\` trả 0 nhưng \`equals\` trả \`false\` thì \`TreeSet\` xử lý thế nào? => \`TreeSet\` coi là trùng và bỏ phần tử sau, vì nó chỉ dùng phép so sánh. Ví dụ \`BigDecimal\` 1.0 và 1.00.
- Sắp xếp danh sách có giá trị \`null\` thế nào? => Bọc comparator bằng \`Comparator.nullsLast(...)\` hoặc \`nullsFirst(...)\`, nếu không sẽ gặp \`NullPointerException\`.
# core-10
- Vì sao class phải là \`final\`? => Để không ai tạo lớp con rồi thêm trạng thái hoặc viết lại getter, làm mất tính bất biến.
- Field \`final List\` thì list đó có sửa được không? => Được. \`final\` chỉ cấm gán lại biến, nội dung list vẫn thêm, xóa được. Vì vậy phải copy.
- Muốn đổi một field của object immutable thì làm sao? => Tạo object mới với giá trị mới, hay viết thành method kiểu \`withStatus(...)\`. \`LocalDate.plusDays()\` cũng làm vậy.
# core-11
- Đóng gói và trừu tượng khác nhau ở đâu? => Đóng gói là giấu dữ liệu và kiểm soát việc sửa. Trừu tượng là giấu cách làm, chỉ đưa ra việc làm được. Một cái bảo vệ, một cái đơn giản hóa.
- Class toàn getter và setter có phải đóng gói tốt không? => Không hẳn. Ai cũng \`setBalance()\` được thì chẳng khác để \`public\`. Nên có method theo nghiệp vụ như \`withdraw()\` có kiểm tra.
- Java có đa kế thừa không? => Không với class, để tránh việc hai lớp cha có cùng method mà không biết chọn cái nào. Với interface thì được, trùng \`default\` thì class phải tự viết lại.
# core-12
- Dùng \`+\` nối chuỗi trong vòng lặp thì hại gì? => Mỗi vòng tạo chuỗi mới và copy lại toàn bộ phần cũ, 10.000 vòng là rất chậm. Nối trên một dòng ngoài vòng lặp thì compiler đã tối ưu, không cần lo.
- \`intern()\` làm gì? => Đưa chuỗi vào String Pool và trả về bản trong đó. Ít khi cần dùng; lạm dụng làm pool phình to.
- String Pool nằm ở vùng nhớ nào? => Từ Java 7 nằm trong heap nên GC dọn được. Trước đó nằm ở PermGen, dễ đầy.
# core-13
- Tự làm một LRU cache bằng \`LinkedHashMap\` thế nào? => Tạo với \`accessOrder = true\` rồi viết lại \`removeEldestEntry()\` trả \`true\` khi vượt kích thước. Nó không thread-safe, dự án thật nên dùng Caffeine.
- \`TreeMap\` có cho key \`null\` không? => Không khi dùng thứ tự tự nhiên, vì phải gọi \`compareTo\` trên \`null\`. \`HashMap\` và \`LinkedHashMap\` thì cho một key \`null\`.
- Bên trong \`HashSet\` là gì? => Là một \`HashMap\`: phần tử làm key, value là một object giả dùng chung. Vì vậy cũng phải viết đúng \`equals\` và \`hashCode\`.
# core-14
- \`return\` trong \`try\` thì \`finally\` có chạy không? => Có, \`finally\` chạy trước khi method thật sự trả về. Đừng \`return\` trong \`finally\`, vì nó che mất kết quả và cả exception.
- Khi nào \`finally\` không chạy? => Khi gọi \`System.exit()\`, tiến trình bị tắt ngang, hoặc máy mất điện.
- Biến \`final\` có giúp thread-safe không? => Giúp một phần: field \`final\` gán xong trong constructor thì thread khác thấy đúng giá trị. Nhưng nếu nó trỏ tới object sửa được thì vẫn không an toàn.
# java8-0
- \`Optional\` có \`flatMap\` để làm gì? => Khi hàm bên trong cũng trả \`Optional\`. Dùng \`map\` sẽ ra \`Optional<Optional<T>>\`, \`flatMap\` thì ra \`Optional<T>\`.
- \`o.getItems()\` trả \`null\` thì \`flatMap\` ở trên có lỗi không? => Có, \`NullPointerException\`. Lọc \`null\` trước, hoặc dùng \`Stream.ofNullable()\`. Tốt nhất là entity luôn trả list rỗng.
- Lấy danh sách sản phẩm không trùng từ mọi đơn thì viết thế nào? => Sau \`flatMap\` thêm \`.map(Item::getProductId).distinct().toList()\`. \`distinct()\` dựa vào \`equals\` và \`hashCode\`.
# java8-1
- Viết \`list.stream().filter(...)\` mà không có thao tác kết thúc thì sao? => Không có gì chạy cả, kể cả lệnh in trong \`filter\`.
- \`filter\` rồi \`map\` thì chạy hết \`filter\` cho cả danh sách rồi mới \`map\` à? => Không, từng phần tử đi qua cả chuỗi rồi mới tới phần tử sau. Riêng \`sorted\` phải gom đủ dữ liệu mới chạy tiếp.
- Dùng lại một stream lần thứ hai thì sao? => Ném \`IllegalStateException\`. Cần dùng lại thì tạo stream mới từ danh sách gốc.
# java8-2
- Muốn parallel stream dùng thread pool riêng thì làm thế nào? => Có mẹo chạy nó bên trong một \`ForkJoinPool\` riêng, nhưng đó không phải hành vi được cam kết. Cần kiểm soát pool thì dùng \`ExecutorService\` hoặc \`CompletableFuture\`.
- \`forEach\` với parallel stream có giữ thứ tự không? => Không. Cần thứ tự thì dùng \`forEachOrdered\`, nhưng mất bớt lợi ích của việc chạy song song.
- Trong parallel stream, \`list.add()\` vào \`ArrayList\` bên ngoài có sao không? => Có, mất phần tử hoặc lỗi vì \`ArrayList\` không thread-safe. Dùng \`collect\` hoặc \`toList()\`.
# java8-3
- \`orElseThrow()\` khác \`get()\` thế nào? => Khi không truyền gì thì hai cái giống nhau, nhưng tên \`orElseThrow\` nói rõ ý hơn. Truyền \`() -> new NotFoundException(id)\` để có lỗi nghiệp vụ rõ ràng.
- \`findByEmail(e).orElse(createUser(e))\` sai ở đâu? => \`createUser\` luôn chạy kể cả khi đã có user, tạo ra bản ghi thừa. Phải dùng \`orElseGet(() -> createUser(e))\`.
- \`Optional.of(null)\` thì sao? => Ném \`NullPointerException\` ngay. Giá trị có thể \`null\` thì dùng \`Optional.ofNullable()\`.
# java8-4
- Vì sao không nên để \`Optional\` làm field? => Nó không \`Serializable\`, tốn thêm object, và nhiều thư viện như JPA không hiểu. Để field bình thường, getter trả \`Optional\` nếu cần.
- \`if (opt.isPresent()) opt.get()\` có gì chưa hay? => Chạy đúng nhưng chẳng khác kiểm tra \`null\`. Viết gọn bằng \`map\`, \`ifPresent\` hoặc \`ifPresentOrElse\`.
- Method trả về \`Optional\` mà lại \`return null\` thì sao? => Rất tệ, bên gọi vẫn dính \`NullPointerException\` ở chỗ không ngờ tới. Luôn trả \`Optional.empty()\`.
# java8-5
- \`Error\` khác \`Exception\` thế nào? => \`Error\` là lỗi nặng của JVM như \`OutOfMemoryError\`, thường không nên bắt để chạy tiếp. \`Exception\` là lỗi ứng dụng xử lý được.
- Bắt \`IOException\` rồi ném \`RuntimeException\` thì cần chú ý gì? => Truyền lỗi gốc vào: \`new AppException("...", e)\`. Quên thì mất stack trace gốc, rất khó tìm nguyên nhân.
- \`catch (Exception e) {}\` để trống có hại gì? => Lỗi biến mất, dữ liệu có thể sai mà không ai biết, transaction vẫn commit. Ít nhất phải log, hoặc chỉ bắt đúng loại mình xử lý được.
- Vừa log vừa ném lại thì có vấn đề gì? => Một lỗi bị log nhiều lần ở nhiều tầng, đọc log rất rối. Chọn một: xử lý và log, hoặc ném lên cho tầng trên log.
# java8-6
- Vì sao \`List<Integer>\` không gán được cho \`List<Number>\`? => Nếu được thì có thể thêm \`Double\` vào danh sách \`Integer\`. Java chặn luôn từ lúc biên dịch.
- Lấy phần tử từ \`List<? super Integer>\` thì ra kiểu gì? => Chỉ chắc là \`Object\`, vì danh sách thật có thể là \`List<Number>\` hoặc \`List<Object>\`.
- \`List<?>\` khác \`List<Object>\` thế nào? => \`List<?>\` nhận mọi loại list nhưng không thêm được gì ngoài \`null\`. \`List<Object>\` chỉ nhận đúng \`List<Object>\` và thêm được mọi thứ.
# java8-7
- Vì sao Java làm type erasure? => Để code cũ trước Java 5 chạy chung được với code generic, không phải biên dịch lại thư viện.
- Jackson làm sao biết phải parse ra \`List<User>\`? => Dùng \`new TypeReference<List<User>>() {}\`. Lớp con vô danh này giữ thông tin kiểu trong file class nên đọc lại được bằng reflection.
- Heap pollution là gì? => Là khi một biến generic lại chứa sai kiểu, thường do ép kiểu không kiểm tra. Lỗi \`ClassCastException\` chỉ nổ ra sau này, ở chỗ lấy ra dùng.
# java8-8
- Muốn kiểm tra dữ liệu khi tạo record thì viết ở đâu? => Ở compact constructor: \`record Age(int v) { Age { if (v < 0) throw ...; } }\`. Không cần viết phần gán field.
- Record có kế thừa class khác được không? => Không, vì nó đã ngầm kế thừa \`java.lang.Record\`. Nhưng implements interface thì được.
- Dùng record làm request DTO với \`@Valid\` được không? => Được. Đặt \`@NotBlank\` ngay trên các thành phần của record, Jackson và Spring Boot 3 đều hỗ trợ.
# java8-9
- Khối \`try\` ném lỗi A, \`close()\` ném lỗi B thì bên ngoài thấy lỗi nào? => Thấy A. B nằm trong \`A.getSuppressed()\`.
- Khai báo hai resource, cái thứ hai mở bị lỗi thì sao? => Cái thứ nhất vẫn được đóng. Đây là chỗ code \`finally\` tự viết hay sai.
- \`Stream\` có cần đóng không? => Stream từ collection thì không. Stream từ file như \`Files.lines()\`, hoặc \`Stream\` trả về từ Spring Data thì có, nên đặt trong try-with-resources.
# java8-10
- \`Stream.toList()\` khác \`collect(Collectors.toList())\` thế nào? => \`toList()\` trả danh sách không sửa được. \`Collectors.toList()\` hiện trả \`ArrayList\` nên sửa được, dù tài liệu không cam kết. Đổi qua lại có thể gây \`UnsupportedOperationException\`.
- Sealed class giải quyết vấn đề gì? => Khai báo rõ chỉ những lớp nào được kế thừa. Từ Java 21, \`switch\` theo kiểu trên sealed class được compiler kiểm tra đã xử lý đủ trường hợp.
- Lên Java 17 từ Java 8 hay vướng gì? => Thư viện cũ dùng reflection vào class nội bộ của JDK bị chặn, \`javax.annotation\`, JAXB đã bị bỏ khỏi JDK. Lên Spring Boot 3 thì phải đổi \`javax\` sang \`jakarta\`.
# java8-11
- Vì sao biến ngoài dùng trong lambda phải là "effectively final"? => Lambda giữ một bản copy của biến cục bộ và có thể chạy sau, ở thread khác. Nếu biến đổi được thì hai bên lệch nhau.
- \`@FunctionalInterface\` có bắt buộc không? => Không. Nó chỉ nhờ compiler báo lỗi nếu ai đó thêm method trừu tượng thứ hai.
- \`this\` trong lambda khác trong anonymous class thế nào? => Trong lambda là object của class bên ngoài. Trong anonymous class là chính object vô danh đó.
# java8-12
- Muốn \`groupingBy\` ra Map giữ thứ tự thì sao? => Dùng bản ba tham số: \`groupingBy(Order::getStatus, LinkedHashMap::new, toList())\`, hoặc \`TreeMap::new\` để xếp theo key.
- \`Collectors.toMap\` gặp key trùng thì sao? => Ném \`IllegalStateException\`. Truyền thêm hàm gộp, ví dụ \`(a, b) -> b\` để lấy cái sau.
- \`partitioningBy\` khác \`groupingBy\` thế nào? => \`partitioningBy\` chia đúng hai nhóm \`true\`/\`false\` và luôn có đủ hai key. \`groupingBy\` chỉ có key nào có dữ liệu.
- Key gom nhóm bị \`null\` thì sao? => \`groupingBy\` ném \`NullPointerException\`. Lọc trước hoặc đổi \`null\` thành giá trị như \`UNKNOWN\`.
# conc-0
- \`AtomicInteger\` an toàn mà không khóa bằng cách nào? => Dùng lệnh CAS của CPU: chỉ ghi nếu giá trị hiện tại vẫn đúng như lúc đọc, sai thì thử lại.
- Khi nào \`LongAdder\` tốt hơn \`AtomicLong\`? => Khi rất nhiều thread cùng tăng, vì nó chia ra nhiều ô rồi cộng lại lúc đọc. Đổi lại \`sum()\` không phải con số chính xác tại một thời điểm.
- App chạy 3 máy thì \`AtomicInteger\` đếm có đúng không? => Không, mỗi máy có biến riêng. Đếm chung thì dùng Redis \`INCR\` hoặc \`UPDATE ... SET n = n + 1\` ở DB.
# conc-1
- Không có \`volatile\`, vì sao thread khác không thấy giá trị mới? => CPU có cache riêng và compiler được phép giữ biến trong thanh ghi hoặc đổi thứ tự lệnh. \`volatile\` cấm những việc đó với biến này.
- \`synchronized\` trên method thường và method \`static\` khóa cái gì? => Method thường khóa object \`this\`, method \`static\` khóa object \`Class\`. Hai khóa khác nhau nên chúng không chặn nhau.
- Hai instance khác nhau cùng gọi method \`synchronized\` thì có chờ nhau không? => Không, mỗi object một khóa. Đây là lỗi hay gặp khi tưởng đã an toàn.
- Vì sao không nên khóa trên \`String\` hoặc \`Integer\`? => Chúng có thể được dùng chung toàn JVM, code khác vô tình khóa cùng object làm chờ nhau. Dùng \`private final Object lock = new Object()\`.
# conc-2
- Vì sao đủ core rồi lại xếp hàng chứ không tạo thêm thread? => Vì tạo thread tốn kém, Java ưu tiên dùng lại thread đang có. Muốn ngược lại thì dùng \`SynchronousQueue\`, hoặc cách làm của Tomcat: tăng thread trước rồi mới xếp hàng.
- Core 5, max 10, queue 100, gửi 200 việc cùng lúc thì sao? => 5 việc chạy ngay, 100 việc vào hàng đợi, 5 việc làm tăng thread lên 10, còn 90 việc bị từ chối (nếu chưa việc nào kịp xong).
- Tắt pool cho đúng thì làm thế nào? => Gọi \`shutdown()\` để ngừng nhận việc mới, \`awaitTermination()\` chờ việc đang chạy, quá hạn thì \`shutdownNow()\`.
- Task ném exception trong pool thì có thấy không? => Dùng \`submit()\` thì lỗi nằm im trong \`Future\`, chỉ hiện khi gọi \`get()\`. Dùng \`execute()\` thì in ra log lỗi. Nên tự bắt và log trong task.
# conc-3
- Pool mặc định của \`@Async\` trong Spring Boot có an toàn không? => Core là 8 nhưng queue không giới hạn, nên quá tải thì việc dồn trong RAM. Nên đặt \`queue-capacity\` và \`max-size\` trong cấu hình.
- Nên đặt tên thread trong pool để làm gì? => Đọc log và thread dump biết ngay việc nào thuộc pool nào. Dùng \`ThreadFactory\` hoặc \`setThreadNamePrefix\`.
- Có nên dùng một pool chung cho mọi việc không? => Không nên. Việc chậm chiếm hết thread làm việc khác kẹt theo. Tách pool theo loại việc.
# conc-4
- Bốn điều kiện để xảy ra deadlock là gì? => Tài nguyên chỉ một người giữ, vừa giữ vừa chờ thêm, không giành lại được, và chờ thành vòng. Phá một điều kiện là hết, dễ nhất là phá vòng chờ bằng thứ tự khóa.
- Chuyển tiền từ A sang B và B sang A cùng lúc, khóa thế nào? => Luôn khóa tài khoản có ID nhỏ trước, bất kể ai chuyển cho ai.
- Livelock và starvation khác deadlock thế nào? => Livelock: các thread vẫn chạy nhưng cứ nhường nhau mãi không xong. Starvation: một thread không bao giờ tới lượt vì bị thread khác giành.
# conc-5
- \`ConcurrentHashMap\` mà viết \`map.put(k, map.get(k) + 1)\` có đúng không? => Không, đọc và ghi là hai bước rời nhau. Dùng \`merge(k, 1, Integer::sum)\`.
- Vì sao không cho value \`null\`? => Vì \`get\` trả \`null\` sẽ không biết là không có key hay value bằng \`null\`, và giữa hai lần kiểm tra thread khác có thể đã đổi.
- \`size()\` của nó có chính xác không? => Chỉ là ước lượng khi có thread đang ghi. Đừng dùng nó để quyết định logic quan trọng.
- Trong \`computeIfAbsent\` gọi API chậm có sao không? => Có, nó giữ khóa của ô đó nên thread khác cần ô này phải chờ. Hàm bên trong nên nhanh và không sửa chính map đó.
# conc-6
- \`future.get()\` chờ mãi thì sao? => Thread gọi bị treo. Luôn dùng \`get(5, TimeUnit.SECONDS)\` rồi \`cancel\` nếu quá hạn.
- Lỗi trong \`Callable\` tới tay mình ở dạng nào? => Bọc trong \`ExecutionException\`, lấy lỗi gốc bằng \`getCause()\`.
- \`future.cancel(true)\` có chắc dừng được việc không? => Không. Nó chỉ gửi tín hiệu interrupt; code phải tự kiểm tra hoặc đang ở lệnh chờ biết phản ứng với interrupt thì mới dừng.
# conc-7
- \`thenApply\` và \`thenApplyAsync\` khác nhau thế nào? => \`thenApply\` có thể chạy ngay trên thread vừa làm xong việc trước. Bản \`Async\` đưa sang pool, nên truyền pool của mình vào.
- Không truyền executor thì chạy ở đâu? => Ở \`ForkJoinPool.commonPool()\`, số thread ít và dùng chung toàn ứng dụng. Gọi API ở đó dễ làm nghẽn chỗ khác.
- Một trong 3 API lỗi thì \`allOf\` ra sao? => \`allOf\` chờ tất cả xong rồi báo lỗi. Muốn vẫn lấy phần còn lại thì gắn \`exceptionally\` hoặc \`handle\` cho từng cái trước khi gộp.
- Đặt timeout cho \`CompletableFuture\` thế nào? => Từ Java 9 có \`orTimeout()\` để ném lỗi và \`completeOnTimeout()\` để trả giá trị mặc định. Việc bên dưới vẫn có thể chạy tiếp, nên HTTP client cũng phải có timeout riêng.
# conc-8
- Spring dùng \`ThreadLocal\` ở đâu? => Ở \`SecurityContextHolder\`, \`RequestContextHolder\`, và chỗ giữ connection của transaction. Vì vậy sang thread khác là mất user và mất transaction.
- Muốn mang thông tin user sang \`@Async\` thì làm sao? => Truyền qua tham số là rõ nhất. Hoặc dùng \`TaskDecorator\` để copy MDC, \`DelegatingSecurityContextAsyncTaskExecutor\` cho thông tin đăng nhập.
- \`InheritableThreadLocal\` có giải quyết được không? => Chỉ copy lúc tạo thread mới. Với pool, thread đã tạo từ trước nên nhận dữ liệu cũ hoặc sai người.
# conc-9
- Bật virtual thread trong Spring Boot thế nào? => Java 21 và Spring Boot 3.2 trở lên, đặt \`spring.threads.virtual.enabled=true\`. Tomcat sẽ xử lý mỗi request trên một virtual thread.
- "Pinning" là gì? => Là lúc virtual thread không nhả được thread thật, ví dụ đang chờ trong khối \`synchronized\` ở Java 21. Từ Java 24 trường hợp \`synchronized\` đã được sửa.
- Có nên tạo pool cho virtual thread không? => Không, chúng rẻ nên tạo mới cho mỗi việc. Muốn giới hạn số việc cùng lúc thì dùng \`Semaphore\`.
- Có virtual thread rồi thì nút nghẽn chuyển đi đâu? => Thường tới connection pool của DB và API đối tác, vì giờ có thể có hàng nghìn request cùng xin.
# conc-10
- Máy 4 core, mỗi request tính 20 ms, chờ DB 80 ms thì cần khoảng bao nhiêu thread? => 4 × (1 + 80/20) = 20 thread. Đó là điểm bắt đầu, sau đó load test để chỉnh.
- Tăng thread lên thật nhiều thì hại gì? => Tốn RAM cho stack, CPU mất thời gian chuyển qua lại, và dồn tải vào DB. Nhiều khi còn chậm hơn.
- \`CallerRunsPolicy\` nguy hiểm khi nào? => Khi bên gửi là thread nhận request của Tomcat: thread đó phải tự làm việc nặng nên không nhận request mới.
# conc-11
- "Reentrant" nghĩa là gì? => Thread đang giữ khóa thì vào lại được khóa đó mà không tự kẹt. \`synchronized\` cũng vậy. Vào mấy lần phải nhả đủ bấy nhiêu lần.
- Khóa công bằng (fair) có nên bật không? => Thường không. Nó cho thread chờ lâu nhất vào trước nhưng giảm tốc độ chung khá nhiều.
- \`ReadWriteLock\` dùng khi nào? => Khi đọc nhiều ghi ít: nhiều thread đọc cùng lúc, chỉ khi ghi mới phải chờ một mình.
# conc-12
- Một việc bị lỗi, không gọi \`countDown()\` thì sao? => Thread chờ treo mãi. Đặt \`countDown()\` trong \`finally\` và dùng \`await(timeout, unit)\`.
- \`Semaphore\` khác \`CountDownLatch\` thế nào? => \`Semaphore\` giới hạn bao nhiêu thread được làm cùng lúc, ví dụ tối đa 10 lời gọi tới đối tác. \`CountDownLatch\` là chờ đủ N việc xong.
- Dùng \`CountDownLatch\` trong test để làm gì? => Cho nhiều thread cùng xuất phát một lúc để thử tranh chấp, và chờ tất cả xong rồi mới kiểm tra kết quả.
# jvm-0
- Biến cục bộ \`User u = new User()\` thì cái gì ở stack, cái gì ở heap? => Tham chiếu \`u\` ở stack, object \`User\` ở heap. Method kết thúc thì \`u\` mất, object thành rác nếu không ai khác giữ.
- \`-Xms\`, \`-Xmx\`, \`-Xss\` là gì? => Heap ban đầu, heap tối đa, và kích thước stack của mỗi thread.
- Trong container đặt heap thế nào? => Dùng \`-XX:MaxRAMPercentage\`, khoảng 70-75%. Phần còn lại cho Metaspace, stack thread, bộ nhớ native. Đặt heap sát giới hạn thì container dễ bị kill (OOMKilled).
- \`OutOfMemoryError\` khác bị OOMKilled thế nào? => \`OutOfMemoryError\` do JVM ném, có log và heap dump được. OOMKilled là hệ điều hành giết tiến trình vì vượt giới hạn, Java không kịp ghi gì.
# jvm-1
- Biến \`static\` nằm ở Metaspace hay heap? => Từ Java 8, giá trị biến \`static\` nằm trên heap cùng object \`Class\`. Metaspace chỉ chứa mô tả class.
- Metaspace không giới hạn thì có sao không? => Mặc định nó lớn dần tới hết RAM của máy. Nên đặt giới hạn để lỗi hiện sớm, không kéo sập cả máy.
- Vì sao thư viện sinh proxy có thể làm đầy Metaspace? => Mỗi proxy là một class mới. Nếu cứ tạo liên tục mà không cache thì số class tăng mãi.
# jvm-2
- Vùng young chia nhỏ thế nào? => Gồm Eden và hai vùng Survivor. Object mới ở Eden, sống sót thì được copy qua lại giữa hai Survivor, đủ số lần thì lên old.
- "Stop-the-world" là gì? => Lúc GC dừng mọi thread của ứng dụng để làm việc. Minor GC cũng dừng nhưng thường rất ngắn.
- Object rất lớn được để ở đâu? => Với G1, object từ nửa region trở lên là "humongous" và vào thẳng vùng riêng thuộc old. Tạo nhiều sẽ làm GC vất vả.
# jvm-3
- Vì sao Java không dùng cách đếm tham chiếu? => Vì hai object trỏ vòng vào nhau sẽ không bao giờ về 0, và phải cập nhật số đếm liên tục.
- Weak reference và soft reference khác nhau thế nào? => Weak: GC gặp là dọn. Soft: chỉ dọn khi sắp hết bộ nhớ. \`WeakHashMap\` dùng loại weak cho key.
- Gán \`obj = null\` có cần thiết không? => Hầu như không, biến cục bộ tự hết phạm vi. Chỉ có ích khi một object sống lâu đang giữ thứ không cần nữa.
- Gọi \`System.gc()\` có dọn ngay không? => Không chắc, chỉ là lời đề nghị, và có thể gây full GC. Không dùng trong code production.
# jvm-4
- Đặt \`MaxGCPauseMillis\` thật nhỏ thì sao? => G1 dọn ít vùng mỗi lần nên phải chạy thường xuyên hơn, thông lượng giảm, có thể không theo kịp rồi rơi vào full GC.
- Container nhỏ 1 CPU thì Java có dùng G1 không? => Có thể không. JVM thấy máy ít hơn 2 CPU hoặc dưới khoảng 2 GB RAM thì chọn Serial GC. Kiểm tra bằng \`-Xlog:gc\`.
- ZGC đổi lại điều gì để dừng ngắn? => Làm phần lớn việc cùng lúc với ứng dụng nên tốn thêm CPU và bộ nhớ. Hợp với heap lớn và hệ thống nhạy độ trễ.
# jvm-5
- Viết một ví dụ rò bộ nhớ ngắn? => \`static Map<String, User> cache\` chỉ \`put\` mà không xóa. Mỗi user mới là thêm một object sống mãi.
- Cache trong bộ nhớ nên làm thế nào cho an toàn? => Dùng Caffeine với \`maximumSize\` và \`expireAfterWrite\`, đừng tự làm bằng \`HashMap\`.
- Inner class không \`static\` gây rò thế nào? => Nó ngầm giữ tham chiếu tới object bên ngoài. Inner class sống lâu thì object ngoài cũng không được dọn. Thêm \`static\` nếu không cần object ngoài.
# jvm-6
- Trong MAT, "shallow size" và "retained size" khác nhau thế nào? => Shallow là riêng object đó. Retained là toàn bộ bộ nhớ được trả lại nếu dọn nó. Tìm rò thì xem retained.
- RAM của tiến trình tăng nhưng heap ổn định thì nghi gì? => Bộ nhớ ngoài heap: quá nhiều thread, direct buffer, Metaspace, thư viện native. Bật Native Memory Tracking rồi xem bằng \`jcmd <pid> VM.native_memory\`.
- Không lấy được heap dump trên production thì làm gì? => Dùng \`jcmd <pid> GC.class_histogram\` lấy hai lần cách nhau rồi so class nào tăng số lượng. Nhẹ hơn nhưng vẫn làm dừng một chút.
# jvm-7
- \`ClassNotFoundException\` khác \`NoClassDefFoundError\` thế nào? => Cái đầu: gọi nạp class theo tên mà không thấy. Cái sau: lúc biên dịch có nhưng lúc chạy thiếu, hoặc khối \`static\` của class bị lỗi khi khởi tạo.
- Gặp \`NoSuchMethodError\` thì nghi gì? => Hai phiên bản của cùng thư viện, lúc chạy nạp nhầm bản cũ. Xem \`mvn dependency:tree\` để tìm và loại bản thừa.
- Tomcat vì sao phá quy tắc hỏi cha trước? => Để mỗi ứng dụng web dùng phiên bản thư viện riêng. Nó tìm trong ứng dụng trước, trừ class gốc của Java.
# spring-0
- \`BeanFactory\` và \`ApplicationContext\` khác nhau thế nào? => \`ApplicationContext\` là bản đầy đủ: thêm sự kiện, đa ngôn ngữ, AOP, và tạo sẵn bean singleton lúc khởi động. Thực tế luôn dùng cái này.
- Không có Spring thì có làm DI được không? => Được, tự truyền dependency qua constructor là DI rồi. Spring chỉ tự động hóa việc tạo và nối.
- Bean được tạo lúc nào? => Singleton tạo ngay khi khởi động, nên cấu hình sai là biết liền. Đặt \`@Lazy\` thì tới lúc dùng mới tạo, lỗi cũng hiện muộn hơn.
# spring-1
- Constructor injection có cần ghi \`@Autowired\` không? => Không, nếu class chỉ có một constructor. Nhiều dự án dùng \`@RequiredArgsConstructor\` của Lombok cho gọn.
- Gặp phụ thuộc vòng A cần B, B cần A thì sửa sao? => Tách phần dùng chung ra class C, hoặc đổi một chiều thành sự kiện. \`@Lazy\` chỉ là chữa tạm. Spring Boot 2.6 trở lên mặc định cấm phụ thuộc vòng.
- Khi nào vẫn dùng setter injection? => Khi dependency không bắt buộc hoặc cần đổi được sau khi tạo. Rất hiếm.
- Constructor có 10 tham số thì xử lý thế nào? => Class đang lo quá nhiều việc. Tách theo nghiệp vụ, chứ đừng gom 10 cái vào một object cho đẹp.
# spring-2
- Hai request cùng gọi một service singleton thì có phải chờ nhau không? => Không. Mỗi request chạy trên thread riêng, biến cục bộ riêng, chỉ dùng chung object service.
- Bean có field \`Map\` làm cache thì sao? => Phải là \`ConcurrentHashMap\` và có giới hạn. Chạy nhiều máy thì mỗi máy một bản, dữ liệu có thể lệch.
- Đổi sang scope \`prototype\` có chữa được không? => Không nên. Controller vẫn là singleton nên thực ra chỉ có một bản được đưa vào. Sửa gốc là đừng lưu trạng thái trong bean.
- Vì sao inject \`HttpServletRequest\` vào bean singleton lại an toàn? => Vì Spring đưa vào một proxy, mỗi lần gọi nó tìm đúng request của thread hiện tại.
# spring-3
- Inject \`List<PaymentStrategy>\` thì thứ tự thế nào? => Theo \`@Order\` hoặc \`Ordered\`. Không đặt thì đừng dựa vào thứ tự.
- Bean có thể không tồn tại thì inject thế nào? => Dùng \`ObjectProvider<T>\` rồi \`getIfAvailable()\`, hoặc \`Optional<T>\`.
- Muốn mỗi môi trường một bản cài đặt thì sao? => Dùng \`@Profile("dev")\` hoặc \`@ConditionalOnProperty\`, để mỗi lúc chỉ có một bean.
# spring-4
- \`@PostConstruct\` gọi method \`@Transactional\` của chính nó thì có transaction không? => Không, vì proxy chưa bọc xong và lại là tự gọi. Dùng \`ApplicationRunner\` hoặc nghe \`ApplicationReadyEvent\`.
- Bean \`prototype\` có chạy \`@PreDestroy\` không? => Không. Spring tạo xong là giao cho mình, không theo dõi nữa.
- \`kill -9\` thì \`@PreDestroy\` có chạy không? => Không. Chỉ chạy khi tắt êm như \`kill\` thường (SIGTERM). Đặt \`server.shutdown=graceful\` để chờ request đang xử lý.
# spring-5
- Muốn biết vì sao một auto-configuration không chạy thì xem ở đâu? => Chạy với \`--debug\` để in báo cáo điều kiện, hoặc mở actuator \`/conditions\`.
- Tắt một auto-configuration thế nào? => \`@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)\` hoặc thuộc tính \`spring.autoconfigure.exclude\`.
- Tự viết một starter cần gì? => Class có \`@AutoConfiguration\` và các điều kiện, khai báo trong file \`META-INF/spring/...AutoConfiguration.imports\`, kèm \`@ConfigurationProperties\`.
- \`@SpringBootApplication\` gồm những gì? => \`@SpringBootConfiguration\`, \`@EnableAutoConfiguration\` và \`@ComponentScan\`. Vì quét từ package của class này nên phải đặt nó ở package ngoài cùng.
# spring-6
- Đổi \`@Service\` thành \`@Component\` thì app có chạy không? => Vẫn chạy bình thường. Khác nhau ở ý nghĩa và các công cụ, quy tắc AOP dựa vào tên annotation.
- Interface kế thừa \`JpaRepository\` có cần \`@Repository\` không? => Không, Spring Data tự tạo bean và đã chuyển lỗi sẵn.
- \`@RestController\` khác \`@Controller\` thế nào? => \`@RestController\` là \`@Controller\` cộng \`@ResponseBody\`: giá trị trả về thành JSON, không phải tên trang.
# spring-7
- JDK proxy và CGLIB khác nhau thế nào? => JDK proxy tạo theo interface. CGLIB tạo lớp con của class. Spring Boot mặc định dùng CGLIB, nên class hoặc method \`final\` không bọc được.
- Pointcut, advice, aspect là gì? => Pointcut: chạy ở method nào. Advice: chạy code gì, trước hay sau. Aspect: class gom hai thứ đó.
- Một method có cả \`@Transactional\` và aspect log thì cái nào chạy trước? => Theo \`@Order\`, số nhỏ nằm ngoài cùng. Transaction mặc định ưu tiên thấp nhất nên nằm trong cùng.
- Bạn từng tự viết aspect cho việc gì? => Ví dụ hợp lý: ghi lịch sử thao tác, đo thời gian chạy, kiểm tra quyền dữ liệu. Nhớ nói cả nhược điểm: người đọc code khó thấy nó đang chạy.
# spring-8
- Lỗi ném trong filter có vào \`@RestControllerAdvice\` không? => Không, vì filter chạy ngoài Spring MVC. Phải tự ghi response, hoặc chuyển cho \`HandlerExceptionResolver\`.
- Đọc body trong filter để log thì gặp vấn đề gì? => Body chỉ đọc được một lần, controller sau đó nhận rỗng. Bọc bằng \`ContentCachingRequestWrapper\` và log sau khi chạy xong.
- \`OncePerRequestFilter\` để làm gì? => Đảm bảo filter chỉ chạy một lần mỗi request, kể cả khi có forward nội bộ hoặc chuyển sang trang lỗi.
# spring-9
- Có nhiều \`@ExceptionHandler\` khớp thì chọn cái nào? => Cái gần kiểu lỗi nhất. Vì vậy có thể để \`Exception.class\` làm lưới cuối cùng trả 500.
- Lỗi 500 nên trả gì cho client? => Thông báo chung kèm trace ID để họ gửi lại cho mình tra log. Không trả câu SQL, tên bảng hay stack trace.
- Mã lỗi nghiệp vụ nên thiết kế thế nào? => Có mã cố định như \`ORDER_ALREADY_APPROVED\` để frontend xử lý và dịch, thông báo chỉ để đọc. HTTP status vẫn phải đúng nghĩa.
# spring-10
- Trong \`@Configuration\`, method \`@Bean\` này gọi method \`@Bean\` kia thì có tạo object mới không? => Không, vì class được bọc CGLIB nên trả về bean có sẵn. Đặt \`proxyBeanMethods = false\` thì mất điều này.
- Tự khai báo \`new ObjectMapper()\` làm \`@Bean\` có hại gì? => Bản mặc định của Spring Boot bị thay, mất các cài đặt như xử lý ngày giờ. Nên tùy chỉnh qua customizer có sẵn.
- \`@Bean\` có tự gọi \`close()\` khi tắt app không? => Có, Spring tự nhận method \`close\` hoặc \`shutdown\` công khai và gọi khi dừng.
# spring-11
- \`@Valid\` khác \`@Validated\` thế nào? => \`@Valid\` là chuẩn Jakarta và kiểm tra được object lồng nhau. \`@Validated\` của Spring có thêm nhóm (groups), ví dụ lúc tạo khác lúc sửa.
- Object con bên trong DTO có tự kiểm tra không? => Không, phải đặt \`@Valid\` trên field đó, hoặc \`List<@Valid ItemDto>\`.
- \`@NotNull\`, \`@NotEmpty\`, \`@NotBlank\` khác nhau thế nào? => \`@NotNull\`: khác \`null\`. \`@NotEmpty\`: thêm không rỗng. \`@NotBlank\`: chỉ cho chuỗi, phải có ký tự khác khoảng trắng.
- Kiểm tra email trùng ở service là đủ chưa? => Chưa. Hai request cùng lúc đều thấy chưa có. Phải có unique ở DB và bắt lỗi trùng để trả 409.
# spring-12
- Cùng một thuộc tính đặt ở nhiều nơi thì lấy cái nào? => Tham số dòng lệnh cao nhất, rồi biến môi trường, rồi file theo profile, cuối cùng là \`application.yml\`.
- \`@ConfigurationProperties\` hơn \`@Value\` ở đâu? => Gom nhóm, có kiểu rõ ràng, kiểm tra được bằng \`@Validated\` ngay lúc khởi động. \`@Value\` rải rác, sai tên thì khó tìm.
- Kubernetes Secret có mã hóa sẵn không? => Mặc định chỉ là Base64, ai đọc được là thấy. Cần bật mã hóa etcd, giới hạn quyền, hoặc dùng Vault.
# spring-13
- ShedLock hoạt động thế nào? => Trước khi chạy, mỗi máy cố ghi một dòng khóa trong DB hoặc Redis. Máy nào ghi được thì chạy, máy khác bỏ qua lần đó.
- \`@Scheduled\` mặc định có mấy thread? => Một. Job này chạy lâu thì job khác phải chờ. Tăng bằng \`spring.task.scheduling.pool.size\`.
- \`fixedRate\` khác \`fixedDelay\` thế nào? => \`fixedRate\` tính từ lúc bắt đầu lần trước. \`fixedDelay\` tính từ lúc lần trước chạy xong, nên luôn có khoảng nghỉ.
- \`@Async\` trả \`void\` mà bị lỗi thì sao? => Bên gọi không biết. Spring chỉ ghi log qua \`AsyncUncaughtExceptionHandler\`. Cần xử lý thì trả \`CompletableFuture\`.
# spring-14
- Bean \`request\` đưa vào singleton thì làm sao không lỗi? => Spring đưa vào proxy (\`proxyMode = TARGET_CLASS\`, có sẵn trong \`@RequestScope\`), mỗi lần gọi sẽ lấy đúng bean của request hiện tại.
- Dùng bean \`request\` trong \`@Async\` thì sao? => Lỗi, vì thread khác không gắn với request nào. Lấy dữ liệu ra trước rồi truyền qua tham số.
- Singleton của Spring khác Singleton pattern thế nào? => Spring là một object cho mỗi container và mỗi tên bean, vẫn \`new\` tay được. Pattern thì một object cho cả classloader và chặn việc \`new\`.
# jpa-0
- Fetch join hai collection cùng lúc thì sao? => Số dòng nhân lên (5 món × 3 ghi chú = 15 dòng), và nếu cả hai là \`List\` thì ném \`MultipleBagFetchException\`. Lấy từng cái bằng query riêng, hoặc dùng batch size.
- \`default_batch_fetch_size = 100\` thì 100 đơn cần mấy query? => Hai: một lấy đơn, một lấy khách bằng \`WHERE id IN (...)\`. Không còn 101 query.
- Làm sao để test tự phát hiện N+1? => Đếm số câu SQL trong test bằng Hibernate \`Statistics\` hoặc thư viện datasource-proxy, vượt mức thì test đỏ.
- Gọi \`findById\` trong vòng lặp có phải N+1 không? => Cùng bản chất. Gom ID rồi gọi \`findAllById\` một lần, sau đó đưa vào \`Map\` để tra.
# jpa-1
- Tắt open-in-view rồi thì lỗi hiện ra ở đâu? => Ở chỗ đổi entity sang JSON hoặc mapper chạy ngoài service. Đó là điều tốt: thấy sớm chỗ chưa lấy đủ dữ liệu.
- \`Hibernate.initialize()\` dùng thế nào? => Gọi trong transaction để tải sẵn quan hệ lazy. Dùng được nhưng vẫn thêm query, \`JOIN FETCH\` thường tốt hơn.
- Trả thẳng entity ra JSON còn hại gì khác? => Lộ field nội bộ, vòng lặp vô hạn khi hai entity trỏ nhau, và đổi bảng là đổi luôn API. Dùng DTO.
- \`enable_lazy_load_no_trans\` có nên bật không? => Không. Mỗi lần đọc lazy sẽ mở session và connection mới, gây N+1 ngầm và dữ liệu không nhất quán.
# jpa-2
- Đặt EAGER thì \`findAll()\` có dùng JOIN không? => Không chắc. Với JPQL, Hibernate chạy câu chính trước rồi thêm query cho từng quan hệ EAGER, thành N+1.
- Vì sao \`@OneToOne\` phía \`mappedBy\` khó lazy? => Bảng này không có khóa ngoại nên Hibernate phải query mới biết là \`null\` hay có. Cách tránh: dùng \`@MapsId\` và chỉ để quan hệ một chiều.
- \`getReferenceById()\` để làm gì? => Lấy proxy chỉ có ID mà không query. Tiện khi chỉ cần gán khóa ngoại, ví dụ \`order.setUser(...)\`.
# jpa-3
- \`persist\` và \`merge\` khác nhau thế nào? => \`persist\` đưa chính object đó vào theo dõi. \`merge\` copy dữ liệu sang một bản khác được theo dõi và trả về bản đó, object cũ vẫn detached.
- \`save()\` của Spring Data gọi cái nào? => Entity mới thì \`persist\`, ngược lại \`merge\`. Nó đoán mới hay cũ qua ID hoặc \`@Version\` bằng \`null\`. Tự gán ID thì nó tưởng là cũ nên thêm một câu \`SELECT\`.
- Cập nhật từ DTO nên làm thế nào? => Trong transaction, \`findById\` rồi sửa từng field cho phép. Đừng dựng entity từ request rồi \`save\`, dễ ghi \`null\` đè lên field không gửi.
# jpa-4
- \`flush\` và \`commit\` khác nhau thế nào? => \`flush\` gửi SQL xuống DB nhưng còn rollback được. \`commit\` mới chốt. Hibernate tự \`flush\` trước commit và trước một số query.
- Tải 10.000 entity trong một transaction thì tốn gì? => Hibernate giữ thêm bản chụp của từng cái và so lại hết khi flush. Chỉ đọc thì dùng DTO hoặc \`readOnly\`.
- \`@Modifying\` với JPQL \`UPDATE\` có đi qua dirty checking không? => Không, nó sửa thẳng DB nên entity đang giữ trong session thành cũ. Thêm \`clearAutomatically = true\`.
# jpa-5
- Vì sao Spring chọn mặc định như vậy? => Theo thói quen cũ của EJB: checked exception coi như kết quả nghiệp vụ có thể xử lý tiếp, unchecked là lỗi bất ngờ.
- Dùng \`@SneakyThrows\` ném \`IOException\` thì có rollback không? => Không. Lombok chỉ giấu với compiler, lúc chạy nó vẫn là \`IOException\`.
- Đặt \`rollbackFor\` ở từng method hay quên thì làm sao? => Tạo exception nghiệp vụ kế thừa \`RuntimeException\`, hoặc annotation riêng gộp sẵn \`@Transactional(rollbackFor = Exception.class)\`.
# jpa-6
- Inject chính nó vào nó để gọi qua proxy được không? => Được nếu thêm \`@Lazy\`, nhưng khó hiểu cho người đọc. Tách sang bean khác rõ ràng hơn.
- Method ngoài có \`@Transactional\`, gọi method trong cùng class không có annotation thì sao? => Vẫn nằm trong transaction của method ngoài, vì cùng thread và connection đó. Chỉ là cấu hình riêng của method trong bị bỏ qua.
- \`TransactionTemplate\` có lợi gì? => Thấy rõ chỗ bắt đầu và kết thúc, dễ để phần gọi API ra ngoài transaction, không phụ thuộc proxy.
# jpa-7
- Phần chạy trong \`REQUIRES_NEW\` có đọc được dữ liệu transaction ngoài chưa commit không? => Không, vì là connection khác. Nếu nó sửa đúng dòng mà bên ngoài đang khóa thì hai bên chờ nhau tới timeout.
- \`NESTED\` khác \`REQUIRES_NEW\` thế nào? => \`NESTED\` dùng savepoint trên cùng connection: phần trong rollback riêng được, nhưng ngoài rollback thì trong cũng mất. JPA thường không hỗ trợ.
- \`MANDATORY\` và \`NEVER\` dùng làm gì? => \`MANDATORY\`: phải có sẵn transaction, không thì lỗi. \`NEVER\`: có transaction là lỗi, ví dụ để chặn việc gọi API ngoài trong transaction.
- Pool có 10 connection, 10 request cùng vào method có \`REQUIRES_NEW\` lồng bên trong thì sao? => Cả 10 giữ connection ngoài và chờ thêm một cái nữa, không ai có, tất cả đứng tới timeout.
# jpa-8
- Câu SQL thật khi dùng \`@Version\` là gì? => \`UPDATE ... SET ..., version = 6 WHERE id = 1 AND version = 5\`. Số dòng bị sửa bằng 0 thì ném \`OptimisticLockException\`.
- Bị lỗi optimistic lock thì tự retry được không? => Được nếu thao tác tính lại từ dữ liệu mới, và phải chạy lại cả transaction từ đầu. Còn người dùng sửa form thì nên báo để họ xem lại.
- User mở form 10 phút rồi lưu, \`@Version\` có tự bắt được không? => Chỉ khi gửi version ra form và gửi lại lúc lưu để so. Nếu tải entity mới rồi ghi đè thì version luôn khớp, mất dữ liệu của người khác.
- \`FOR UPDATE SKIP LOCKED\` dùng khi nào? => Khi nhiều worker cùng lấy việc trong một bảng: dòng nào đang bị khóa thì bỏ qua, lấy dòng khác, không phải chờ.
# jpa-9
- JPQL query hai lần giống nhau thì cache cấp 1 có giúp không? => Vẫn chạy SQL hai lần, chỉ là trả về cùng object đã có. Cache cấp 1 chỉ tránh query khi tìm theo ID.
- Cache cấp 2 với nhiều máy thì có vấn đề gì? => Nếu cache nằm trong bộ nhớ từng máy thì máy khác giữ bản cũ. Cần cache dùng chung hoặc đặt thời hạn ngắn.
- Có người sửa thẳng DB thì cache cấp 2 biết không? => Không, nó trả dữ liệu cũ tới khi hết hạn. Đây là lý do nhiều dự án chỉ dùng Redis tự quản lý.
# jpa-10
- Transaction gắn với thread hiện tại nhờ đâu? => Nhờ \`ThreadLocal\` giữ connection. Vì vậy \`@Async\` hay parallel stream bên trong không dùng chung transaction.
- \`@Transactional\` nên đặt ở tầng nào? => Ở service, vì một nghiệp vụ có thể gọi nhiều repository. Đặt ở controller thì giữ connection quá lâu.
- Gửi email trong \`@Transactional\` rồi rollback thì sao? => Email đã gửi không rút lại được. Gửi sau commit bằng \`@TransactionalEventListener\`.
- \`timeout\` của \`@Transactional\` hoạt động thế nào? => Quá hạn thì câu SQL kế tiếp bị lỗi và rollback. Nó không cắt được đoạn code Java hoặc lời gọi API đang chạy.
# jpa-11
- Thay cả list con bằng \`order.setItems(newList)\` khi có \`orphanRemoval\` thì sao? => Hibernate ném lỗi vì mất collection đang theo dõi. Phải \`getItems().clear()\` rồi \`addAll()\`.
- Xóa cha có 10.000 con bằng cascade thì chậm ở đâu? => Hibernate tải hết con rồi xóa từng dòng. Dùng một câu JPQL \`DELETE\` cho con trước, hoặc \`ON DELETE CASCADE\` ở DB.
- Quan hệ hai chiều quên gán phía con thì sao? => Phía con mới giữ khóa ngoại. Quên \`item.setOrder(order)\` thì cột đó \`null\`. Nên viết hàm \`addItem()\` gán cả hai phía.
# jpa-12
- Ghép điều kiện tùy chọn trong QueryDSL thế nào? => Dùng \`BooleanBuilder\`, hoặc viết hàm trả \`BooleanExpression\` hay \`null\`. \`where()\` tự bỏ qua \`null\`.
- Sắp xếp theo cột người dùng chọn thì làm sao cho an toàn? => Đối chiếu tên cột với danh sách cho phép rồi mới đổi sang Q-class. Không đưa thẳng chuỗi từ request vào.
- Đếm tổng cho phân trang có cần query đầy đủ JOIN không? => Không, câu đếm nên bỏ join và sắp xếp không ảnh hưởng số dòng. Trang cuối ít dữ liệu thì có thể khỏi đếm nhờ \`PageableExecutionUtils\`.
# jpa-13
- Hibernate có báo khi phân trang trong bộ nhớ không? => Có cảnh báo \`HHH000104\` hoặc tương tự trong log, rất dễ bỏ sót. Đặt \`hibernate.query.fail_on_pagination_over_collection_fetch=true\` để lỗi luôn.
- Fetch join \`@ManyToOne\` rồi phân trang có sao không? => Không sao, vì mỗi đơn chỉ có một khách nên số dòng không tăng.
- Query 2 lấy theo danh sách ID thì thứ tự có giữ không? => Không, \`IN\` không giữ thứ tự. Phải \`ORDER BY\` lại giống query 1 hoặc xếp lại trong code.
# jpa-14
- Vì sao \`IDENTITY\` chặn việc gộp? => Hibernate cần biết ID ngay sau khi lưu, mà \`IDENTITY\` chỉ có ID sau từng câu \`INSERT\`. \`SEQUENCE\` thì lấy trước được cả dải ID.
- \`saveAll()\` có tự gộp thành một câu không? => Không, nó gọi \`save\` từng cái. Chỉ gộp khi đã đặt \`batch_size\` và kiểu ID cho phép.
- Nên để cả 100.000 dòng trong một transaction không? => Không nên: giữ khóa lâu, lỗi một dòng mất hết. Chia lô 500-1.000 dòng mỗi transaction, ghi lại lô đã xong.
# jpa-15
- Trong \`readOnly\` mà gọi \`save()\` thì sao? => Thường im lặng không lưu, vì Hibernate không tự flush nữa. Nếu câu ghi vẫn chạy xuống DB, ví dụ ID kiểu \`IDENTITY\`, thì PostgreSQL báo lỗi transaction chỉ đọc. Đừng dựa vào một hành vi.
- Chỉ đọc một câu query thì có cần transaction không? => Repository đã tự có. Nhưng đọc nhiều câu cần cùng session để lazy, hoặc cùng ảnh dữ liệu, thì nên bọc.
- Dùng \`readOnly\` để đọc từ replica thì cẩn thận gì? => Vừa ghi xong đọc ngay ở replica có thể chưa thấy. Luồng đó phải đọc ở primary.
# jpa-16
- B không có \`@Transactional\` thì có bị vậy không? => Không. Không có proxy ở B thì không ai đánh dấu rollback, A bắt lỗi rồi commit bình thường.
- Repository ném \`DataIntegrityViolationException\`, bắt lại rồi chạy tiếp được không? => Không an toàn. Session của Hibernate đã hỏng, PostgreSQL còn từ chối mọi câu SQL tiếp theo trong transaction đó. Phải mở transaction mới.
- \`noRollbackFor\` dùng khi nào? => Khi B ném một lỗi nghiệp vụ mà vẫn muốn giữ dữ liệu đã ghi, ví dụ lưu số lần nhập sai OTP rồi ném lỗi.
# sql-0
- Cùng câu SQL chạy tay thì nhanh, trong app thì chậm, vì sao? => Có thể khác tham số nên khác kế hoạch chạy, khác kiểu dữ liệu tham số, đang chờ khóa, hoặc thật ra chậm ở lúc chờ connection hay tải quá nhiều dòng.
- Tìm câu chậm trên cả hệ thống bằng gì? => PostgreSQL có \`pg_stat_statements\`, MySQL có slow query log. Xếp theo tổng thời gian, vì câu 50 ms chạy triệu lần đáng sửa hơn câu 10 giây chạy một lần.
- Thêm index rồi mà vẫn chậm thì sao? => Xem lại \`EXPLAIN\` có dùng index đó không. Thống kê cũ thì chạy \`ANALYZE\`. Có thể index trả quá nhiều dòng, phải quay lại bảng lấy từng dòng.
- \`COUNT(*)\` trên bảng 100 triệu dòng chậm thì làm gì? => Hỏi có cần số chính xác không. Có thể dùng số ước lượng, bảng đếm sẵn, hoặc chỉ hiện "có trang sau".
# sql-1
- Clustered index và secondary index trong MySQL InnoDB khác nhau thế nào? => Clustered là chính bảng, xếp theo khóa chính. Secondary chỉ chứa cột index và khóa chính, nên tìm xong phải quay lại bảng lấy thêm cột.
- Covering index là gì? => Index chứa đủ mọi cột câu query cần, không phải quay lại bảng nên rất nhanh. \`EXPLAIN\` hiện \`Using index\` hoặc \`Index Only Scan\`.
- Có nên đánh index cột giới tính, trạng thái không? => Đứng riêng thường vô ích vì mỗi giá trị quá nhiều dòng. Nhưng ghép với cột khác, hoặc index một phần \`WHERE status = 'PENDING'\` khi số dòng này ít, thì rất tốt.
- Vì sao UUID ngẫu nhiên làm khóa chính trong InnoDB chậm? => Dòng mới chèn vào vị trí bất kỳ nên phải tách trang liên tục, và khóa dài làm mọi index phụ to lên. UUIDv7 tăng dần theo thời gian đỡ hơn.
# sql-2
- \`WHERE a = 1 OR b = 2\` có dùng index không? => Chỉ tốt khi cả \`a\` và \`b\` đều có index để DB gộp lại. Không thì viết thành \`UNION ALL\` hai câu, nhớ loại dòng trùng.
- Buộc phải lọc theo \`LOWER(email)\` thì sao? => Tạo index trên biểu thức \`LOWER(email)\`, PostgreSQL và MySQL 8 đều có. Hoặc lưu sẵn cột đã chuẩn hóa.
- Cần tìm \`LIKE '%abc%'\` thì làm thế nào? => PostgreSQL dùng \`pg_trgm\` với index GIN. MySQL dùng FULLTEXT. Nhu cầu tìm kiếm lớn thì Elasticsearch.
- \`!=\` và \`NOT IN\` có dùng index không? => Thường không, vì khớp gần hết bảng. Ngoài ra \`NOT IN\` với danh sách có \`NULL\` trả về rỗng, nên dùng \`NOT EXISTS\`.
# sql-3
- \`WHERE a = 1 AND c = 3\` thì index dùng tới đâu? => Tìm nhanh theo \`a\`, còn \`c\` chỉ lọc tiếp trong các dòng của \`a = 1\`, vì thiếu \`b\` ở giữa.
- \`WHERE b = 2 AND a = 1\` viết ngược thứ tự có sao không? => Không sao, DB tự sắp xếp lại. Quan trọng là thứ tự cột trong index, không phải trong câu query.
- \`WHERE a = 1 ORDER BY b\` có cần sắp xếp thêm không? => Không, vì trong nhóm \`a = 1\` dữ liệu đã xếp sẵn theo \`b\`. Đây là lý do hay đặt cột sắp xếp vào cuối index.
- Đã có index \`(a, b)\` thì còn cần index \`(a)\` không? => Thường không, \`(a, b)\` phục vụ được cả hai. Bỏ \`(a)\` để ghi nhanh hơn.
# sql-4
- Thứ tự DB chạy một câu \`SELECT\` là gì? => \`FROM\` và \`JOIN\`, \`WHERE\`, \`GROUP BY\`, \`HAVING\`, \`SELECT\`, \`ORDER BY\`, \`LIMIT\`. Vì vậy \`WHERE\` không dùng được tên đặt trong \`SELECT\`.
- \`COUNT(*)\`, \`COUNT(col)\`, \`COUNT(DISTINCT col)\` khác nhau thế nào? => Đếm mọi dòng; đếm dòng có \`col\` khác \`NULL\`; đếm số giá trị khác nhau, bỏ \`NULL\`.
- Tìm email bị trùng trong bảng thì viết sao? => \`SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1\`.
# sql-5
- DB làm sao giữ được dữ liệu khi mất điện? => Ghi thay đổi vào nhật ký trên đĩa trước khi báo commit (WAL ở PostgreSQL, redo log ở InnoDB). Khởi động lại thì đọc nhật ký để khôi phục.
- Chữ C trong ACID có giống chữ C trong CAP không? => Không. ACID: dữ liệu đúng ràng buộc. CAP: đọc ở máy nào cũng thấy bản ghi mới nhất.
- Hai service hai DB thì còn ACID chung không? => Không. Mỗi DB chỉ đảm bảo phần mình. Phải dùng Saga và Outbox, chấp nhận nhất quán trễ.
# sql-6
- MVCC là gì? => DB giữ nhiều phiên bản của một dòng. Người đọc xem bản cũ phù hợp, nên đọc không chặn ghi và ghi không chặn đọc.
- Repeatable Read của MySQL có chặn phantom không? => Phần lớn có: đọc thường thì xem ảnh cũ, đọc có khóa thì khóa cả khoảng (gap lock). PostgreSQL ở mức này cũng không có phantom.
- Lost update là gì, mức nào chặn được? => Hai người cùng đọc 100, cùng cộng 10, kết quả 110 thay vì 120. Read Committed không chặn. Dùng \`SET n = n + 10\`, \`@Version\` hoặc \`FOR UPDATE\`.
- Write skew là gì? => Hai transaction đọc cùng điều kiện nhưng sửa hai dòng khác nhau, gộp lại thì sai luật. Ví dụ hai bác sĩ cùng xin nghỉ vì thấy còn người kia trực. Cần Serializable hoặc khóa chung một dòng.
# sql-7
- Keyset theo \`created_at\` mà nhiều dòng trùng giờ thì sao? => Bị sót hoặc lặp. Sắp theo hai cột: \`WHERE (created_at, id) < (:t, :id) ORDER BY created_at DESC, id DESC\`, có index tương ứng.
- Bắt buộc phải nhảy trang thì tối ưu offset thế nào? => Lấy ID trước bằng covering index rồi mới join lại lấy đủ cột. Hoặc giới hạn số trang tối đa.
- \`Page\` và \`Slice\` của Spring Data khác nhau thế nào? => \`Page\` chạy thêm câu đếm tổng. \`Slice\` chỉ lấy dư một dòng để biết còn trang sau không, nhanh hơn.
# sql-8
- Lấy đơn mới nhất của mỗi khách thì viết sao? => \`ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created_at DESC) AS rn\` trong câu con, rồi lọc \`rn = 1\` ở ngoài.
- Vì sao không viết \`WHERE rn = 1\` ngay trong cùng câu? => Vì \`WHERE\` chạy trước khi tính window function. Phải bọc bằng CTE hoặc câu con.
- \`LAG\` và \`SUM() OVER\` dùng làm gì? => \`LAG\` lấy giá trị dòng trước, ví dụ so doanh thu với tháng trước. \`SUM() OVER (ORDER BY ngay)\` tính tổng cộng dồn.
# sql-9
- Xem thông tin deadlock ở đâu? => MySQL: \`SHOW ENGINE INNODB STATUS\`. PostgreSQL: trong log của server, có đủ hai câu SQL đang chờ nhau.
- Vì sao thiếu index lại dễ deadlock? => \`UPDATE\` không có index phải quét nhiều dòng. InnoDB khóa cả những dòng nó đi qua, nên dễ đụng transaction khác.
- Chạy lại sau deadlock cần chú ý gì? => Chạy lại từ đầu transaction, giới hạn 2-3 lần, nghỉ ngẫu nhiên một chút. Bên trong không được có lời gọi API ngoài.
# sql-10
- Tìm khách chưa từng đặt đơn thì viết sao? => \`LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL\`, hoặc \`NOT EXISTS (...)\`.
- JOIN xong tổng tiền bị nhân đôi, vì sao? => Join với hai bảng con làm mỗi dòng lặp lại nhiều lần. Tính tổng từng bảng trong câu con trước rồi mới join.
- \`EXISTS\` và \`IN\` khác nhau thế nào? => DB mới thường tối ưu gần như nhau. \`EXISTS\` dừng khi thấy dòng đầu tiên, và an toàn với \`NULL\` khi dùng dạng phủ định.
# sql-11
- 3NF nói đơn giản là gì? => Mỗi cột chỉ phụ thuộc vào khóa của bảng đó, không phụ thuộc cột khác. Ví dụ không để tên phòng ban trong bảng nhân viên, chỉ để mã phòng.
- Lưu sẵn tổng tiền thì làm sao để không lệch? => Cập nhật trong cùng transaction với chi tiết đơn, chỉ qua một chỗ trong code, và có job kiểm tra lại định kỳ.
- Materialized view khác view thường thế nào? => View thường chạy lại câu query mỗi lần đọc. Materialized view lưu sẵn kết quả, đọc nhanh nhưng phải làm mới. Hợp cho báo cáo.
# sql-12
- Vì sao không đổi tên cột trong một bước? => Lúc deploy có cả bản cũ và bản mới cùng chạy. Đổi tên là bản cũ lỗi ngay, rollback cũng không được.
- Sửa file Flyway đã chạy thì sao? => Flyway thấy checksum khác và không cho khởi động. Luôn viết file mới để sửa tiếp.
- Cập nhật 50 triệu dòng cũ thế nào cho êm? => Chạy theo lô vài nghìn dòng theo ID, commit từng lô, nghỉ giữa các lô, theo dõi replica có bị trễ không, và chạy tiếp được khi dừng giữa chừng.
- Thêm cột \`NOT NULL\` vào bảng lớn thì cẩn thận gì? => Câu \`ALTER\` có thể khóa bảng hoặc phải chờ khóa, làm mọi query phía sau xếp hàng. Đặt \`lock_timeout\`, thêm cột cho phép NULL trước rồi mới thêm ràng buộc.
# sql-13
- Số dòng dự đoán lệch xa số thật thì nghĩa là gì? => Thống kê cũ hoặc hai cột liên quan nhau mà DB không biết, nên chọn sai kế hoạch. Chạy \`ANALYZE\`, PostgreSQL có thể tạo thêm extended statistics.
- Nested loop, hash join, merge join khác nhau thế nào? => Nested loop: hợp khi một bên ít dòng và bên kia có index. Hash join: hai bảng lớn so bằng. Merge join: hai bên đã xếp sẵn.
- \`type\` của MySQL, cái nào tốt cái nào xấu? => Tốt dần: \`ALL\`, \`index\`, \`range\`, \`ref\`, \`eq_ref\`, \`const\`. \`index\` nghe hay nhưng là quét cả index.
# sql-14
- \`TRUNCATE\` có làm ID tự tăng quay về 1 không? => MySQL có. PostgreSQL thì phải thêm \`RESTART IDENTITY\`. \`DELETE\` thì không.
- Soft delete gây rắc rối gì? => Quên lọc là hiện dữ liệu đã xóa, và unique email bị vướng dòng cũ. Dùng \`@SQLRestriction\` của Hibernate, và unique index chỉ tính dòng chưa xóa.
- Xóa 10 triệu dòng log cũ thế nào? => Xóa theo lô nhỏ. Tốt hơn là chia bảng theo tháng (partition) rồi \`DROP\` cả phần cũ, gần như tức thì.
# sql-15
- Hai câu trong \`UNION\` cần điều kiện gì? => Cùng số cột và kiểu tương thích. Tên cột lấy theo câu đầu.
- \`ORDER BY\` đặt ở đâu? => Ở cuối cùng, áp dụng cho cả kết quả gộp. Muốn sắp riêng từng phần thì bọc trong ngoặc và thường kèm \`LIMIT\`.
- Muốn biết dòng đến từ bảng nào thì sao? => Thêm một cột hằng, ví dụ \`'ORDER' AS source\`. Lúc đó hai phần không thể trùng nên dùng \`UNION ALL\`.
# rest-0
- Tạo mới bằng \`PUT\` được không? => Được khi client tự chọn ID, ví dụ \`PUT /files/{ten}\`. Gọi lại vẫn ra một bản. Server sinh ID thì dùng \`POST\`.
- \`DELETE\` gọi lần hai trả 404 thì còn idempotent không? => Còn. Idempotent nói về trạng thái trên server, không phải response phải giống nhau.
- Với \`PATCH\`, làm sao phân biệt "không gửi field" và "gửi null để xóa"? => DTO thường không phân biệt được. Dùng \`JsonNullable\`, đọc \`JsonNode\`, hoặc quy ước theo JSON Merge Patch.
- \`POST\` tạo xong nên trả gì? => 201 kèm header \`Location\` tới bản ghi mới. Việc chạy nền chưa xong thì trả 202.
# rest-1
- Hai request cùng key tới đúng một lúc thì sao? => Cả hai cùng cố ghi key, unique chỉ cho một bên thắng. Bên thua trả 409 hoặc chờ kết quả của bên thắng.
- Cùng key nhưng nội dung khác thì xử lý thế nào? => Lưu thêm mã băm của body. Khác thì trả lỗi (hay dùng 422), không trả kết quả cũ.
- App chết giữa lúc đang xử lý, key kẹt ở trạng thái "đang làm" thì sao? => Đặt thời hạn cho trạng thái đó. Quá hạn thì tra kết quả thật với cổng thanh toán trước khi cho làm lại.
- Giữ key trong bao lâu? => Lâu hơn thời gian client còn có thể gửi lại, thường 24 giờ tới vài ngày, rồi dọn bằng job.
# rest-2
- User A mở đơn của user B thì trả 403 hay 404? => Cả hai đều có lý. Trả 404 để không lộ là đơn đó tồn tại, thường dùng với dữ liệu nhạy cảm. Quan trọng là thống nhất.
- Trong Spring Security, 401 và 403 do ai trả? => 401 do \`AuthenticationEntryPoint\`, 403 do \`AccessDeniedHandler\`. Muốn JSON thống nhất thì cấu hình cả hai.
- Frontend nhận 401 và 403 thì làm gì? => 401: thử làm mới token một lần, không được thì về trang đăng nhập. 403: báo không có quyền, đừng bắt đăng nhập lại.
# rest-3
- 502, 503, 504 khác nhau thế nào? => 502: gateway nhận trả lời hỏng từ phía sau. 503: tạm không phục vụ được. 504: phía sau trả lời quá lâu.
- Tìm kiếm không có kết quả thì trả 404 hay 200? => 200 với danh sách rỗng. 404 dành cho khi lấy một bản ghi cụ thể mà không có.
- Mọi thứ đều trả 200 rồi để mã lỗi trong body thì hại gì? => Giám sát, retry, cache, gateway đều tưởng là thành công. Lỗi tăng mà biểu đồ vẫn xanh.
# rest-4
- Filter JWT của bạn làm gì khi không có token? => Cho đi tiếp mà không gắn user. Phần phân quyền phía sau sẽ quyết định trả 401 hay cho qua nếu là API công khai.
- HS256 và RS256 khác nhau thế nào? => HS256 dùng chung một khóa bí mật cho ký và kiểm tra. RS256 ký bằng khóa riêng, kiểm tra bằng khóa công khai, hợp khi nhiều service cùng kiểm tra.
- \`SessionCreationPolicy.STATELESS\` để làm gì? => Báo Spring Security không tạo và không dùng HTTP session. Mỗi request phải tự mang token.
- User bị khóa tài khoản mà token còn hạn thì sao? => Vẫn vào được tới khi hết hạn nếu chỉ kiểm tra chữ ký. Cần token sống ngắn, hoặc kiểm tra trạng thái user trên Redis.
# rest-5
- Kẻ xấu sửa \`role\` trong payload thành ADMIN thì sao? => Chữ ký không khớp nữa nên bị từ chối, vì họ không có khóa để ký lại.
- Lỗ hổng \`alg: none\` là gì? => Kẻ xấu đổi thuật toán thành "không ký" và thư viện cũ chấp nhận. Phòng: server chỉ định cứng thuật toán, không tin header của token.
- Ngoài chữ ký còn phải kiểm tra gì? => Hạn dùng \`exp\`, nơi phát \`iss\`, và nơi dùng \`aud\` để token cấp cho hệ thống khác không dùng được ở đây.
- Muốn đổi khóa ký mà không đá mọi người ra thì sao? => Dùng \`kid\` trong header: ký bằng khóa mới, vẫn chấp nhận khóa cũ tới khi token cũ hết hạn.
# rest-6
- Đã hỏi Redis mỗi request thì JWT còn lợi gì so với session? => Lợi ít đi thật. Vẫn đỡ được là chỉ cần tra danh sách đen nhỏ, và các service tự kiểm tra chữ ký. Hệ thống đơn giản thì session trên Redis cũng rất ổn.
- Refresh token bị lấy trộm thì phát hiện thế nào? => Mỗi lần dùng thì đổi token mới. Token cũ bị dùng lại nghĩa là có người trộm, hủy toàn bộ chuỗi token của phiên đó.
- "Đăng xuất khỏi mọi thiết bị" làm thế nào? => Xóa mọi refresh token của user, và tăng số phiên bản token lưu theo user để access token cũ bị từ chối.
- Đổi mật khẩu thì có cần làm gì với token không? => Có, hủy các phiên khác như trên, vì có thể user đổi mật khẩu do bị lộ.
# rest-7
- Preflight request là gì? => Trước các request "không đơn giản" (có \`Authorization\`, JSON, \`PUT\`), trình duyệt gửi \`OPTIONS\` hỏi server có cho không. Security chặn \`OPTIONS\` là lỗi CORS ngay.
- \`allowedOrigins("*")\` kèm cookie được không? => Không, trình duyệt từ chối. Phải ghi rõ domain khi \`allowCredentials\` là \`true\`.
- API dùng JWT trong header, tắt CSRF có đúng không? => Đúng, vì trình duyệt không tự gắn header đó. Nhưng refresh token để trong cookie thì endpoint làm mới vẫn cần \`SameSite\` hoặc CSRF token.
- Postman gọi được mà web báo lỗi CORS, vì sao? => CORS do trình duyệt áp dụng. Request thường vẫn tới server, chỉ là JavaScript không được đọc kết quả.
# rest-8
- Salt lưu ở đâu, có cần giấu không? => Nằm ngay trong chuỗi BCrypt, không cần giấu. Nó chỉ để mỗi người một kết quả, làm bảng tra sẵn vô dụng.
- Độ chậm (cost) đặt bao nhiêu? => Mặc định của Spring là 10. Đo trên máy thật sao cho mỗi lần khoảng 100-300 ms; quá cao thì đăng nhập đông người sẽ ăn hết CPU.
- Muốn chuyển từ SHA-256 cũ sang BCrypt thì sao? => Không đổi ngược được mật khẩu. Khi user đăng nhập đúng thì băm lại bằng BCrypt. \`DelegatingPasswordEncoder\` hỗ trợ nhiều kiểu cùng lúc qua tiền tố \`{bcrypt}\`.
- BCrypt có giới hạn độ dài không? => Có, chỉ tính 72 byte đầu. Cần dài hơn thì dùng Argon2.
# rest-9
- Vì sao không trả thẳng access token về trình duyệt? => Token sẽ nằm trên URL, lịch sử, log. Mã dùng một lần thì ngắn hạn, và phải có client secret hoặc PKCE mới đổi được.
- Tham số \`state\` để làm gì? => Chống CSRF: app tạo chuỗi ngẫu nhiên, lúc quay về phải khớp mới nhận.
- OAuth2 và OpenID Connect khác nhau thế nào? => OAuth2 là cấp quyền truy cập. OpenID Connect thêm \`id_token\` để biết user là ai. Đăng nhập bằng Google là OpenID Connect.
- Hai service gọi nhau không có user thì dùng luồng nào? => Client credentials: service dùng ID và secret của nó để xin token.
# rest-10
- Để access token trong biến thì tải lại trang mất, xử lý sao? => Khi mở app thì gọi API làm mới, cookie refresh token tự gửi kèm và nhận access token mới.
- \`HttpOnly\` có chống được XSS hoàn toàn không? => Không. Mã độc không đọc được cookie nhưng vẫn gửi request thay user khi trang đang mở. Vẫn phải chống XSS từ gốc và đặt CSP.
- 5 request cùng nhận 401 rồi cùng làm mới token thì sao? => Nếu đổi refresh token mỗi lần dùng, request sau bị coi là dùng lại token cũ. Frontend phải gom lại chỉ làm mới một lần.
# rest-11
- Lọc theo phòng ban ở mọi câu query, làm sao khỏi quên? => Gom vào một chỗ: hàm điều kiện QueryDSL dùng chung, Hibernate \`@Filter\`, hoặc Row Level Security của PostgreSQL. Kèm test cho trường hợp xem chéo phòng.
- Role thay đổi theo từng phòng (trưởng phòng A, nhân viên phòng B) thì sao? => Bảng gán phải có ba cột: user, role, phòng ban. Kiểm tra quyền luôn kèm phòng ban đang thao tác.
- \`hasRole('ADMIN')\` và \`hasAuthority('ADMIN')\` khác nhau thế nào? => \`hasRole\` tự thêm tiền tố \`ROLE_\`, tức là tìm \`ROLE_ADMIN\`. Nhầm hai cái là lỗi 403 hay gặp.
- Người tạo đơn có được tự duyệt không? => Thường không. Đây là luật nghiệp vụ, phải kiểm tra trong service theo \`createdBy\`, quyền \`REQUEST_APPROVE\` là chưa đủ.
# rest-12
- Xóa cache quyền thất bại thì sao? => User giữ quyền cũ tới khi hết hạn. Đặt TTL ngắn làm lưới đỡ, thử lại việc xóa, và xóa sau khi transaction đã commit.
- Đổi quyền một role có 10.000 user thì xóa cache thế nào? => Cache theo role thay vì theo user, đổi một key là xong. Hoặc dùng số phiên bản chung.
- Redis chết thì cho qua hay chặn? => Đọc quyền từ DB. Cả hai đều không được thì chặn, vì với phân quyền thà từ chối nhầm còn hơn cho nhầm.
# rest-13
- Dùng JPA rồi thì còn bị SQL Injection không? => Còn, nếu nối chuỗi vào \`@Query\`, native query hoặc \`createQuery("..." + name)\`. Phải dùng tham số.
- Vì sao tên cột không truyền bằng \`?\` được? => Tham số chỉ thay cho giá trị, không thay cho tên cột hay bảng. Nên phải so với danh sách cho phép.
- IDOR có xảy ra ở API sửa và xóa không? => Có, và nguy hiểm hơn. Cả ID nằm trong body cũng phải kiểm tra, không chỉ ID trên URL.
- Mass assignment là gì? => Client gửi thêm field như \`"role":"ADMIN"\` và server gán thẳng vào entity. Dùng DTO chỉ có field cho phép.
# rest-14
- Có nhiều \`SecurityFilterChain\` thì sao? => Spring lấy chain đầu tiên khớp \`securityMatcher\`, theo \`@Order\`. Hay dùng khi \`/api\` theo JWT còn \`/admin\` theo session.
- \`permitAll()\` rồi thì filter JWT có chạy không? => Vẫn chạy, \`permitAll\` chỉ bỏ kiểm tra quyền. Vì vậy filter ném lỗi khi token sai sẽ chặn cả API công khai.
- Đăng ký filter là \`@Component\` thì gặp gì? => Spring Boot tự gắn thêm nó vào Servlet, nên có thể chạy ngoài ý muốn. Tắt bằng \`FilterRegistrationBean.setEnabled(false)\` hoặc không để là bean.
- Thứ tự luật trong \`authorizeHttpRequests\` có quan trọng không? => Có, luật khớp đầu tiên thắng. Luật cụ thể để trên, \`anyRequest()\` để cuối.
# rest-15
- Đặt phiên bản ở URL hay ở header? => URL dễ thấy, dễ thử, dễ định tuyến nên hay dùng nhất. Header giữ URL sạch nhưng khó thử và dễ quên.
- Giữ \`/v1\` và \`/v2\` mà không nhân đôi code thì sao? => Chỉ tách controller và DTO, dùng chung service. \`/v1\` chỉ là lớp chuyển đổi dữ liệu.
- Thêm giá trị mới cho enum trong response có làm hỏng client không? => Có thể, nếu client không xử lý giá trị lạ. Nên báo trước và quy ước client phải có nhánh mặc định.
# rest-16
- Kẻ xấu đổi IP liên tục thì đếm theo IP còn tác dụng không? => Ít. Phải đếm thêm theo tài khoản, và theo dõi tổng số lần sai toàn hệ thống để bật CAPTCHA.
- Credential stuffing là gì? => Dùng tài khoản và mật khẩu lộ từ trang khác để thử. Mỗi tài khoản chỉ thử một, hai lần nên khó bắt. Xác thực hai lớp là cách đỡ tốt nhất.
- Tài khoản không tồn tại thì có cần chạy BCrypt không? => Nên chạy với một chuỗi giả, để thời gian trả lời như nhau. Không thì kẻ xấu đo thời gian là biết email nào có thật.
- API quên mật khẩu nên trả lời thế nào? => Luôn trả "nếu email tồn tại, chúng tôi đã gửi hướng dẫn", link dùng một lần, hạn ngắn, và cũng giới hạn số lần.
# test-0
- Đạt 90% coverage thì đã yên tâm chưa? => Chưa. Coverage chỉ cho biết dòng nào được chạy, không cho biết có kiểm tra đúng kết quả không. Test không có \`assert\` vẫn tăng coverage.
- Test lúc xanh lúc đỏ (flaky) thì xử lý thế nào? => Tìm nguyên nhân: phụ thuộc giờ hệ thống, thứ tự chạy, \`Thread.sleep\`, dữ liệu dùng chung. Truyền \`Clock\`, dùng Awaitility, dọn dữ liệu mỗi test.
- Có nên test method \`private\` không? => Không test trực tiếp, test qua method công khai. Nếu nó phức tạp tới mức muốn test riêng thì nên tách thành class.
# test-1
- \`@InjectMocks\` có nhược điểm gì? => Không tìm được chỗ để đưa mock vào thì nó im lặng, field bị \`null\`. Tự \`new Service(mockA, mockB)\` rõ ràng hơn.
- \`when(repo.findById(1L))\` nhưng code gọi với \`2L\` thì sao? => Mock trả mặc định, với \`Optional\` là rỗng. Ở chế độ strict, Mockito còn báo stub không khớp.
- \`ArgumentCaptor\` dùng khi nào? => Khi muốn xem object đã truyền vào mock có đúng nội dung không, ví dụ đơn được \`save\` có trạng thái \`PENDING\`.
- Mock quá nhiều thì có hại gì? => Test chỉ kiểm tra lại cách viết code, sửa cấu trúc là vỡ dù kết quả vẫn đúng. Nên ưu tiên kiểm tra kết quả hơn là \`verify\`.
# test-2
- Khi nào thật sự cần spy? => Khi class cũ khó tách mà muốn thay đúng một method. Code mới cần spy thường là dấu hiệu nên tách class.
- \`when(spy.get(0))\` với list rỗng thì sao? => Nó gọi \`get(0)\` thật và ném \`IndexOutOfBoundsException\` ngay lúc đặt stub. Vì vậy phải dùng \`doReturn\`.
- Mockito mock được method \`static\` hay \`final\` không? => \`final\`: được, mặc định từ Mockito 5. \`static\`: dùng \`mockStatic\` trong try-with-resources, nhưng nên hạn chế.
# test-3
- Vì sao bộ test Spring chạy càng lúc càng chậm? => Mỗi cấu hình khác nhau tạo một context mới. Dùng nhiều tổ hợp mock bean khác nhau làm mất cache context. Nên có một class test cha dùng chung.
- \`@DataJpaTest\` tự rollback thì có thể bỏ sót lỗi gì? => Lỗi ràng buộc chỉ hiện khi flush. Gọi \`flush()\` hoặc \`TestEntityManager.flush()\` và \`clear()\` trước khi kiểm tra.
- \`@Transactional\` trên test của \`@SpringBootTest\` có bẫy gì? => Test giữ session mở nên che lỗi lazy. Khi gọi qua cổng HTTP thật thì server chạy ở transaction khác, không rollback giúp.
# test-4
- WireMock hơn việc mock client ở điểm nào? => Kiểm tra được cả phần thật: URL, header, parse JSON, timeout, retry. Mock client thì bỏ qua hết các chỗ đó.
- Làm sao biết đối tác đổi API khi test toàn dùng đồ giả? => Contract test chạy định kỳ với sandbox, tách khỏi pipeline chính để họ lỗi không chặn mình deploy.
- Test retry có phải chờ thật vài giây không? => Không. Đặt thời gian chờ rất nhỏ trong cấu hình test, rồi kiểm tra WireMock nhận đúng số lần gọi.
# test-5
- Làm sao để Testcontainers chạy nhanh hơn? => Dùng một container \`static\` chung cho cả bộ test, thay vì mỗi class một cái. Ở máy dev có thể bật chế độ dùng lại.
- Kết nối Testcontainers với Spring Boot thế nào? => Từ Spring Boot 3.1 có \`@ServiceConnection\` tự điền URL. Trước đó dùng \`@DynamicPropertySource\`.
- Dọn dữ liệu giữa các test thế nào? => Rollback nếu test cùng transaction, hoặc \`TRUNCATE\` trước mỗi test. Đừng dựa vào thứ tự chạy.
# test-6
- Container khác máy ảo thế nào? => Container dùng chung nhân hệ điều hành của máy chủ nên nhẹ, khởi động nhanh. Máy ảo có cả hệ điều hành riêng, nặng nhưng cách ly mạnh hơn.
- Volume và bind mount khác nhau thế nào? => Volume do Docker quản lý, hợp cho dữ liệu DB. Bind mount gắn thẳng thư mục trên máy, tiện khi dev.
- App trong container bị tắt ngay khi chạy, xem gì trước? => \`docker logs\`, mã thoát bằng \`docker inspect\`. Mã 137 là bị kill, thường do hết RAM. Mã 1 là app tự lỗi.
# test-7
- \`CMD\` và \`ENTRYPOINT\` khác nhau thế nào? => \`ENTRYPOINT\` là lệnh chính, \`CMD\` là tham số mặc định thay được khi chạy. Nên viết dạng mảng để app nhận được tín hiệu tắt.
- Vì sao không nên chạy container bằng root? => Kẻ xấu chiếm được app thì có quyền root trong container và dễ thoát ra máy chủ hơn. Thêm \`USER\` thường trong Dockerfile.
- Truyền mật khẩu vào lúc build bằng \`ARG\` có sao không? => Có, nó lưu trong lịch sử image, \`docker history\` là thấy. Dùng \`--mount=type=secret\`.
- Layered jar của Spring Boot để làm gì? => Tách thư viện và code thành các layer riêng. Sửa code thì chỉ đẩy layer nhỏ, deploy nhanh hơn.
# test-8
- Đang rebase bị conflict nhiều lần thì làm gì? => Sửa, \`git add\`, \`git rebase --continue\` cho từng commit. Rối quá thì \`git rebase --abort\` để về như cũ. Gộp commit trước khi rebase sẽ đỡ lặp.
- Rebase xong push bị từ chối thì sao? => Vì lịch sử đã đổi. Dùng \`git push --force-with-lease\`, nó từ chối nếu có người khác vừa push, an toàn hơn \`--force\`.
- Squash merge được gì, mất gì? => Nhánh chính gọn, một tính năng một commit, dễ revert. Mất chi tiết từng bước.
# test-9
- Rolling, blue-green và canary khác nhau thế nào? => Rolling: thay dần từng máy. Blue-green: dựng đủ bản mới rồi chuyển một lần, quay lại nhanh nhưng tốn gấp đôi máy. Canary: cho ít người dùng thử bản mới trước.
- Migration DB chạy ở bước nào? => Trước khi lên code mới, và phải để code cũ vẫn chạy được. Nhiều máy cùng khởi động thì Flyway tự khóa để chỉ một máy chạy.
- Pipeline mất 40 phút thì rút ngắn thế nào? => Cache thư viện, chạy test song song, tách test chậm chạy sau, để bước hay lỗi nhất lên đầu.
- Liveness và readiness khác nhau thế nào? => Liveness hỏng thì khởi động lại. Readiness hỏng thì chỉ ngừng gửi request. Đừng kiểm tra DB trong liveness, DB lỗi sẽ làm mọi máy khởi động lại liên tục.
# test-10
- PR dài 2.000 dòng thì bạn review thế nào? => Đề nghị tách nhỏ. Không tách được thì nhờ người viết giải thích luồng chính, xem kỹ phần rủi ro như tiền, quyền, dữ liệu trước.
- Người viết không đồng ý với góp ý của bạn thì sao? => Hỏi lý do, đưa ví dụ lỗi cụ thể. Chỉ là sở thích thì bỏ qua. Vẫn khác ý về điểm quan trọng thì nhờ người thứ ba.
- Code do AI viết thì review có khác không? => Tiêu chuẩn như nhau. Chú ý thêm hàm không có thật, thiếu case biên, test chỉ lặp lại code. Người gửi PR phải giải thích được từng phần.
# test-11
- App trong Compose kết nối DB bằng \`localhost\` thì sao? => Lỗi, vì \`localhost\` là chính container của app. Dùng tên service, ví dụ \`jdbc:postgresql://db:5432/app\`.
- \`docker compose down\` có mất dữ liệu DB không? => Volume có tên thì còn. Thêm \`-v\` là xóa luôn volume.
- Khác nhau giữa \`ports\` và \`expose\`? => \`ports\` mở ra máy ngoài. \`expose\` chỉ là ghi chú; các container cùng mạng gọi nhau được mà không cần mở cổng.
# test-12
- Lỡ \`reset --hard\` mất commit thì lấy lại được không? => Được nếu đã commit: tìm mã trong \`git reflog\` rồi \`git reset --hard <mã>\`. Thay đổi chưa commit thì mất.
- \`--soft\`, \`--mixed\`, \`--hard\` khác nhau thế nào? => \`--soft\`: giữ thay đổi ở staged. \`--mixed\` (mặc định): giữ nhưng bỏ staged. \`--hard\`: xóa hết.
- Revert một merge commit cần chú ý gì? => Phải thêm \`-m 1\` để chọn nhánh chính. Sau này muốn merge lại nhánh đó thì phải revert chính commit revert.
# mq-0
- Xóa cache thất bại sau khi ghi DB thì sao? => Cache giữ giá trị cũ tới khi hết TTL. Thử lại qua queue, hoặc đọc thay đổi từ DB bằng CDC (Debezium) rồi xóa.
- Xóa cache trước rồi mới ghi DB có được không? => Dễ sai hơn: giữa hai bước có người đọc giá trị cũ từ DB và nạp lại vào cache, sau đó DB đổi mà cache vẫn cũ.
- Xóa cache bên trong transaction thì có vấn đề gì? => Chưa commit mà đã xóa thì người khác đọc lại giá trị cũ và nạp vào. Nên xóa sau commit bằng \`AFTER_COMMIT\`.
- \`@Cacheable\` của Spring có những bẫy nào? => Tự gọi trong cùng class không chạy, quên cấu hình TTL, và key mặc định không có tên method nên nhớ đặt tên cache riêng.
# mq-1
- Dữ liệu "rỗng" lưu cache bao lâu? => Ngắn, khoảng 1-5 phút. Khi tạo bản ghi thật thì phải xóa key rỗng đó.
- Bloom filter có thể sai kiểu nào? => Báo "có" mà thật ra không có thì có thể. Báo "không có" thì chắc chắn không có. Bản thường không xóa phần tử được.
- Khóa để nạp lại thì các request khác làm gì? => Chờ một chút rồi đọc lại cache, hoặc nhận ngay giá trị cũ. Cách tốt cho key nóng là làm mới trước khi hết hạn.
# mq-2
- Việc chạy lâu hơn thời hạn khóa thì sao? => Khóa tự mất, máy khác vào làm cùng lúc. Redisson có watchdog tự gia hạn khi app còn sống, miễn là không tự đặt thời hạn cố định.
- Vì sao nhả khóa phải dùng Lua? => "Kiểm tra đúng mã của mình" và "xóa" phải là một bước. Tách ra thì giữa chừng khóa hết hạn, mình xóa nhầm khóa của người khác.
- Redis master chết ngay sau khi cấp khóa thì sao? => Khóa có thể chưa kịp sang replica, máy khác lấy được khóa lần nữa. Vì vậy việc quan trọng cần chốt ở DB.
- Fencing token là gì? => Số tăng dần cấp kèm khóa. Nơi ghi dữ liệu từ chối số nhỏ hơn số đã thấy, nên máy bị treo rồi tỉnh lại không ghi đè được.
# mq-3
- Redis 6 trở lên có đa luồng không? => Có dùng thêm luồng cho đọc ghi mạng, nhưng lệnh vẫn chạy trên một luồng chính.
- Gọi 100 lệnh Redis thì tối ưu thế nào? => Phần lớn thời gian là đi lại trên mạng. Dùng pipeline hoặc \`MGET\` để gửi một lần.
- Xóa một key có triệu phần tử thì sao? => \`DEL\` làm Redis đứng một lúc. Dùng \`UNLINK\` để dọn ở luồng nền.
- \`MULTI/EXEC\` có rollback không? => Không. Lệnh lỗi lúc chạy thì các lệnh khác vẫn thực hiện. Cần logic có điều kiện thì dùng Lua.
# mq-4
- Muốn xử lý nhanh hơn số partition cho phép thì làm gì? => Trong consumer chia việc ra nhiều thread theo key, nhưng tự quản lý commit offset sẽ khó hơn. Hoặc tăng partition.
- Consumer group mới bắt đầu đọc từ đâu? => Theo \`auto.offset.reset\`: \`latest\` (mặc định) chỉ đọc message mới, \`earliest\` đọc từ đầu.
- Chọn số partition thế nào? => Lấy lưu lượng cần chia cho tốc độ một consumer, cộng dư cho tương lai. Tăng thì được, giảm thì không.
- Nhóm consumer dừng hai tuần rồi bật lại thì sao? => Message quá thời hạn giữ (mặc định 7 ngày) đã bị xóa. Offset cũng có thể hết hạn, lúc đó áp dụng \`auto.offset.reset\`.
# mq-5
- Producer retry có làm sai thứ tự không? => Có thể nếu tắt chế độ idempotent. Với \`enable.idempotence=true\` (mặc định từ Kafka 3) thì thứ tự trong partition vẫn giữ.
- Một message lỗi, đẩy sang topic retry thì thứ tự còn không? => Không, message sau của cùng đơn sẽ chạy trước. Cần thứ tự thì dừng riêng key đó, hoặc kiểm tra số phiên bản khi xử lý.
- Một khách lớn chiếm 80% message cùng key thì sao? => Một partition bị dồn, consumer đó chậm hẳn. Chọn key chi tiết hơn, ví dụ \`orderId\` thay cho \`customerId\`.
# mq-6
- "Exactly once" của Kafka có giải quyết được không? => Chỉ khi đọc từ Kafka rồi ghi lại vào Kafka. Có ghi DB hoặc gọi API thì vẫn phải tự chống trùng.
- Lưu ID đã xử lý vào Redis thay DB có được không? => Có kẽ hở: nghiệp vụ commit xong mà chưa ghi Redis, hoặc ngược lại. Để cùng transaction với DB là chắc nhất.
- Xử lý có gọi gửi email thì chống trùng thế nào? => Không thể chắc chắn tuyệt đối. Ghi trạng thái trước khi gửi, dùng idempotency key nếu nhà cung cấp hỗ trợ, và chấp nhận rất hiếm khi trùng.
- Bảng ID đã xử lý lớn dần thì sao? => Dọn các ID cũ hơn thời gian Kafka còn giữ message, vì không thể nhận lại nữa.
# mq-7
- Vì sao cần cả \`acks=all\` và \`min.insync.replicas=2\`? => \`acks=all\` chỉ chờ các bản sao đang theo kịp, có lúc chỉ còn một. \`min.insync.replicas=2\` bắt phải có ít nhất hai, không đủ thì báo lỗi cho bên gửi.
- \`kafkaTemplate.send()\` không báo lỗi thì đã chắc gửi được chưa? => Chưa, nó chạy bất đồng bộ. Phải xem kết quả ở \`CompletableFuture\` trả về.
- \`enable.auto.commit=true\` có rủi ro gì? => Offset có thể được commit khi xử lý chưa xong, nhất là khi đẩy việc sang thread khác. Spring Kafka mặc định tắt và tự commit sau khi xử lý.
# mq-8
- Phân biệt lỗi nên retry và không nên thế nào? => Tạm thời như DB timeout thì retry. JSON sai, thiếu dữ liệu bắt buộc thì đưa thẳng vào dead letter.
- Retry ngay trong consumer chờ 10 phút có được không? => Không, vượt \`max.poll.interval.ms\` sẽ bị đá khỏi nhóm. Dùng topic retry riêng, Spring có \`@RetryableTopic\`.
- Message trong dead letter topic rồi ai xử lý? => Phải có cảnh báo, có người chịu trách nhiệm, lưu kèm lý do lỗi, và công cụ gửi lại sau khi sửa. Không ai xem thì cũng như mất.
# mq-9
- Chỉ cần gửi email nền cho app nhỏ thì chọn gì? => Có thể chưa cần cả hai: bảng job trong DB kèm \`SKIP LOCKED\` là đủ. Thêm Kafka là thêm một hệ thống phải vận hành.
- RabbitMQ có đọc lại message cũ được không? => Hàng đợi thường thì không, xác nhận xong là xóa. Có loại Streams để đọc lại, nhưng nhu cầu đó thường chọn Kafka.
- Cần hẹn giờ gửi (delay) thì cái nào tiện hơn? => RabbitMQ, bằng TTL kèm dead letter exchange hoặc plugin. Kafka không có sẵn, phải tự làm bằng DB hoặc topic riêng.
# mq-10
- Lưu object bằng String JSON hay Hash? => JSON gọn khi luôn đọc cả object. Hash khi hay sửa hoặc đọc vài field, nhưng TTL thường đặt cho cả key.
- Làm bảng xếp hạng top 10 thế nào? => \`ZINCRBY\` để cộng điểm, \`ZREVRANGE board 0 9 WITHSCORES\` để lấy top. Hạng của một người dùng \`ZREVRANK\`.
- Đếm số người dùng khác nhau mỗi ngày, hàng triệu người? => HyperLogLog (\`PFADD\`, \`PFCOUNT\`): chỉ tốn khoảng 12 KB, sai số dưới 1%.
# mq-11
- RDB và AOF khác nhau thế nào? => RDB chụp toàn bộ theo chu kỳ, khôi phục nhanh nhưng mất vài phút cuối. AOF ghi từng lệnh, mất ít hơn (thường 1 giây) nhưng file lớn. Có thể bật cả hai.
- Sentinel và Cluster khác nhau thế nào? => Sentinel: một master, tự chuyển sang bản dự phòng khi chết. Cluster: chia dữ liệu ra nhiều master nên chứa được nhiều hơn.
- Redis sống lại nhưng cache trống thì nguy hiểm gì? => Mọi request dồn vào DB cùng lúc. Nạp sẵn key nóng, giới hạn số request được đọc DB, cho traffic vào dần.
- Redis chậm 5 giây còn tệ hơn chết, vì sao? => Vì mọi thread đứng chờ. Đặt timeout rất ngắn, khoảng 100-200 ms, để coi như không có cache.
# mq-12
- Lag chỉ tăng ở một partition thì nghĩ tới gì? => Key bị lệch dồn vào đó, hoặc một message lỗi đang bị thử lại mãi làm kẹt.
- Đang lag một triệu message, tăng consumer thì có thể hại gì? => DB hoặc API phía sau quá tải. Phải xem nút nghẽn trước, rồi mới tăng.
- Message cũ không còn giá trị thì có bỏ được không? => Được nếu nghiệp vụ đồng ý, ví dụ vị trí xe hoặc thông báo cũ. Kiểm tra thời gian trong message rồi bỏ qua, hoặc dời offset.
# mq-13
- LRU và LFU khác nhau thế nào? => LRU xóa key lâu chưa dùng. LFU xóa key ít được dùng. LFU tốt hơn khi có đợt quét lạ đọc nhiều key một lần.
- \`allkeys-lru\` và \`volatile-lru\` khác nhau thế nào? => \`volatile-lru\` chỉ xóa key có TTL. Nếu không key nào có TTL thì nó hành xử như \`noeviction\`.
- Key hết hạn có bị xóa ngay không? => Không. Redis xóa khi có người đọc tới, và quét ngẫu nhiên định kỳ. Vì vậy bộ nhớ có thể cao hơn dự tính.
# mq-14
- Mỗi lần deploy là rebalance nhiều lần, giảm thế nào? => Dùng static membership (\`group.instance.id\`) để khởi động lại nhanh không bị tính là rời nhóm, và cooperative rebalancing để chỉ dời phần cần dời.
- \`session.timeout.ms\` khác \`max.poll.interval.ms\` thế nào? => Cái đầu phát hiện app chết qua heartbeat. Cái sau phát hiện app còn sống nhưng xử lý quá lâu không lấy message tiếp.
- Partition bị lấy đi khi đang xử lý dở thì sao? => Offset chưa commit nên consumer mới xử lý lại message đó. Đây là lý do phải chống trùng.
# micro-0
- Dấu hiệu nào cho thấy nên tách service? => Các team chờ nhau deploy, một phần cần scale khác hẳn, hoặc một phần lỗi hay kéo sập cả hệ thống. "Cho hiện đại" không phải lý do.
- Distributed monolith là gì? => Tách nhiều service nhưng phải deploy cùng nhau, gọi chồng chéo, dùng chung DB. Chịu cả nhược điểm của hai bên.
- Tách từ monolith thì bắt đầu từ đâu? => Từ phần ít phụ thuộc và có ranh giới rõ như thông báo. Đặt lớp chuyển hướng phía trước rồi dời dần (strangler fig), không viết lại hết một lần.
# micro-1
- Gateway đã kiểm tra JWT thì service bên trong có cần kiểm tra nữa không? => Nên có, ít nhất kiểm tra chữ ký và quyền theo dữ liệu. Tin hoàn toàn mạng nội bộ thì lọt một service là lọt hết.
- BFF là gì? => Backend riêng cho từng loại giao diện, ví dụ mobile và web. Nó gộp dữ liệu vừa đủ cho màn hình đó, tránh nhét logic này vào gateway chung.
- Spring Cloud Gateway khác Nginx thế nào? => Nginx mạnh về proxy, TLS, file tĩnh, cấu hình đơn giản. Spring Cloud Gateway viết filter bằng Java nên dễ thêm logic xác thực, định tuyến động.
- Gateway chạy WebFlux thì viết filter phải tránh gì? => Tránh code chặn như gọi JDBC trong filter, vì chỉ có ít thread phục vụ mọi request.
# micro-2
- Chuỗi gọi A → B → C → D đồng bộ, mỗi service 99,9% thì cả chuỗi bao nhiêu? => Khoảng 99,6%. Càng dài càng kém bền và chậm cộng dồn. Nên cắt bớt bằng bất đồng bộ hoặc lưu sẵn bản sao dữ liệu.
- gRPC hơn REST khi nào? => Gọi nội bộ nhiều, cần nhanh, có contract rõ bằng file proto, hỗ trợ luồng. REST dễ thử, hợp cho API công khai và trình duyệt.
- Đổi sang bất đồng bộ thì người dùng biết kết quả bằng cách nào? => Trả 202 kèm mã, giao diện hỏi lại định kỳ, hoặc nhận qua SSE, WebSocket.
# micro-3
- Đếm lỗi theo gì để mở cầu dao? => Theo tỉ lệ lỗi trong một cửa sổ, ví dụ 50% của 20 lời gọi gần nhất, và có số lời gọi tối thiểu để không mở vì một lỗi lẻ. Lời gọi quá chậm cũng nên tính.
- Lỗi 400 có nên tính vào không? => Không, đó là lỗi của mình, đối tác vẫn khỏe. Cấu hình bỏ qua lỗi nghiệp vụ, chỉ đếm timeout, lỗi mạng, 5xx.
- Retry đặt bên trong hay bên ngoài circuit breaker? => Resilience4j mặc định retry ở ngoài, nên mỗi lần thử đều được đếm. Quan trọng là cầu dao đã mở thì đừng retry tiếp.
- 5 máy thì cầu dao có dùng chung trạng thái không? => Thường không, mỗi máy tự đếm. Chấp nhận được vì máy nào cũng sẽ tự thấy lỗi sau ít lời gọi.
# micro-4
- 3 tầng service, mỗi tầng retry 3 lần thì tầng cuối nhận bao nhiêu? => Mỗi tầng gọi tối đa 3 lần thì 3 × 3 × 3 = 27 lần. Chỉ nên retry ở một tầng.
- Jitter là gì, vì sao cần? => Cộng thêm thời gian ngẫu nhiên vào lúc chờ, để mọi client không cùng gọi lại đúng một thời điểm.
- Làm sao biết retry đang gây hại? => Theo dõi tỉ lệ request là retry. Có thể đặt "ngân sách retry", ví dụ không quá 10% tổng số request.
# micro-5
- Bước bù cũng thất bại thì sao? => Retry nhiều lần có giãn cách, vì bước bù phải làm được. Vẫn lỗi thì ghi vào danh sách cần người xử lý và cảnh báo.
- Vì sao không dùng 2PC? => Mọi bên phải giữ khóa chờ nhau, bên điều phối chết là kẹt. API thanh toán bên ngoài cũng không hỗ trợ.
- User thấy gì khi đơn còn \`PENDING\`? => Hiện "đang chờ thanh toán", giữ hàng có thời hạn, quá hạn tự hủy và trả tồn kho.
- Đơn vừa bị hủy vì quá hạn thì tiền mới báo thành công, xử lý sao? => Hoàn tiền tự động hoặc mở lại đơn nếu còn hàng. Phải nghĩ trước trường hợp này trong sơ đồ trạng thái.
# micro-6
- Bộ điều phối chết giữa chừng thì sao? => Trạng thái từng bước phải lưu DB. Khởi động lại thì đọc các saga dở dang rồi chạy tiếp, vì mỗi bước đều idempotent.
- Choreography làm sao tránh vòng lặp sự kiện? => Ghi rõ sơ đồ sự kiện, đặt tên theo việc đã xảy ra, và kiểm tra trạng thái trước khi phát tiếp.
- Saga thiếu tính chất nào của ACID? => Thiếu Isolation: người khác thấy được trạng thái giữa chừng. Xử lý bằng trạng thái \`PENDING\` để đánh dấu chưa chốt.
# micro-7
- Nhiều máy cùng đọc bảng \`outbox\` thì tránh gửi trùng thế nào? => \`SELECT ... FOR UPDATE SKIP LOCKED\` để mỗi máy lấy các dòng khác nhau, hoặc ShedLock để một máy chạy.
- Đọc bảng định kỳ và dùng Debezium khác nhau thế nào? => Đọc định kỳ: dễ làm, trễ vài giây, thêm tải cho DB. Debezium đọc nhật ký DB: gần tức thì nhưng thêm hệ thống phải vận hành.
- Dùng \`@TransactionalEventListener\` gửi Kafka sau commit có thay được outbox không? => Không. App chết ngay sau commit thì message mất. Nó chỉ tránh gửi khi rollback.
- Bảng \`outbox\` phình to thì sao? => Xóa hoặc chuyển đi các dòng đã gửi sau vài ngày, và đánh index cho dòng chưa gửi.
# micro-8
- Lưu trace của mọi request có tốn không? => Rất tốn. Thường chỉ lấy một phần (sampling), và dùng tail sampling để luôn giữ request lỗi hoặc chậm.
- Trace bị đứt giữa chừng thì nghi gì? => Chạy sang thread khác không mang context, client HTTP tự tạo không được gắn, hoặc một service chưa cài OpenTelemetry.
- Span là gì? => Một đoạn việc trong trace, ví dụ một lần gọi HTTP hay một câu SQL, có thời gian bắt đầu và kết thúc. Nhiều span lồng nhau thành một trace.
# micro-9
- Màn hình cần lọc theo dữ liệu của 3 service thì làm sao? => Tạo một bản đọc riêng gom dữ liệu qua sự kiện (CQRS), ví dụ trong Elasticsearch hoặc một bảng phẳng.
- Bản sao dữ liệu bị lệch thì sửa thế nào? => Có job đối chiếu định kỳ và cách nạp lại từ đầu. Sự kiện kèm số phiên bản để bỏ qua tin cũ tới muộn.
- Chưa đủ tiền chạy nhiều DB server thì sao? => Dùng chung một server nhưng mỗi service một schema và một tài khoản riêng, cấm đọc chéo. Sau này tách dễ.
# micro-10
- Connect timeout và read timeout, cái nào chắc chắn chưa xử lý? => Connect timeout: chưa kết nối được nên request chưa tới, thử lại an toàn. Read timeout: có thể đã xử lý rồi.
- Client của mình chờ 10 giây, mình retry đối tác 3 lần × 5 giây thì sao? => Tổng 15 giây, client đã bỏ đi mà mình vẫn chạy. Tổng thời gian retry phải nhỏ hơn thời gian phía gọi chờ.
- Bạn giám sát đối tác bằng gì? => Tỉ lệ lỗi, timeout và p95 theo từng đối tác, tách khỏi chỉ số của mình, kèm cảnh báo trạng thái circuit breaker.
# micro-11
- \`traceparent\` có gì bên trong? => Phiên bản, trace ID, ID của span gọi, và cờ có ghi trace hay không.
- Chạy \`@Async\` bị mất trace ID trong log thì sửa sao? => Đặt \`TaskDecorator\` copy context, hoặc bọc executor bằng \`ContextExecutorService\` của Micrometer.
- Consumer Kafka xử lý theo lô thì trace thế nào? => Một lô có nhiều trace khác nhau, nên tạo một span cho lô và gắn liên kết (link) tới trace của từng message.
# micro-12
- Client-side và server-side load balancing khác nhau thế nào? => Client-side: bên gọi lấy danh sách máy rồi tự chọn. Server-side: gọi một địa chỉ, bên trong tự chia, như Service của Kubernetes.
- Máy vừa chết nhưng danh bạ chưa cập nhật thì sao? => Vẫn có request tới máy đó trong vài giây. Cần timeout ngắn và thử lại ở máy khác.
- Pod đang khởi động có nhận request không? => Không, nếu cấu hình readiness đúng. Thiếu nó thì deploy là có lỗi lẻ tẻ.
# micro-13
- User vừa tạo đơn, vào danh sách không thấy thì xử lý sao? => Giao diện tự chèn đơn vừa tạo, hoặc ngay sau khi ghi thì đọc từ nơi gốc cho user đó.
- Sự kiện tới sai thứ tự làm bản sao sai thì sao? => Mỗi sự kiện kèm số phiên bản, chỉ cập nhật khi phiên bản mới hơn bản đang có.
- Làm sao biết dữ liệu cuối cùng có khớp thật không? => Đo độ trễ giữa hai bên và chạy đối soát định kỳ. Không đo thì "cuối cùng sẽ khớp" chỉ là hy vọng.
# solid-0
- "Một việc" trong chữ S đo bằng gì? => Bằng số lý do phải sửa. Class đổi khi luật tính lương đổi và cả khi mẫu báo cáo đổi thì đang có hai lý do, nên tách.
- Chữ D khác Dependency Injection thế nào? => Chữ D là nguyên tắc: phụ thuộc vào interface. DI là kỹ thuật đưa object vào. Inject thẳng class cụ thể thì có DI nhưng chưa theo chữ D.
- Mỗi service đều phải có một interface chứ? => Không cần nếu chỉ có một bản cài đặt và không định thay. Thêm vào chỉ tăng số file. Cần thì tách sau cũng nhanh.
- Áp dụng SOLID quá mức thì sao? => Quá nhiều class nhỏ, đọc một luồng phải mở mười file. Nên áp dụng ở chỗ hay thay đổi.
# solid-1
- Loại gửi lên không có trong \`Map\` thì xử lý sao? => Trả lỗi 400 rõ ràng, đừng để \`NullPointerException\`. Có thể kiểm tra lúc khởi động rằng mọi giá trị enum đều có class tương ứng.
- Dùng tên bean làm key có nhược điểm gì? => Đổi tên class là hỏng mà compiler không báo. An toàn hơn: mỗi strategy có \`getType()\` trả enum, rồi tự dựng \`Map\` trong constructor.
- Strategy khác State thế nào? => Strategy do bên ngoài chọn cách làm. State thì object tự đổi hành vi theo trạng thái và chuyển sang trạng thái kế tiếp.
# solid-2
- Vì sao double-checked locking cần \`volatile\`? => \`new\` gồm nhiều bước và có thể bị đổi thứ tự. Thiếu \`volatile\`, thread khác có thể thấy object chưa khởi tạo xong.
- Vì sao cách holder thread-safe mà không cần khóa? => JVM đảm bảo mỗi class chỉ khởi tạo một lần, và class lồng bên trong chỉ được nạp khi dùng tới.
- Reflection có phá được Singleton không? => Phá được bản thường vì gọi được constructor \`private\`. \`enum\` thì không, Java chặn sẵn.
- Singleton bị chê ở điểm nào? => Như biến toàn cục: giấu phụ thuộc, khó thay bằng đồ giả khi test, trạng thái dính giữa các test.
# solid-3
- \`List.of()\` ném lỗi khi \`add\` có vi phạm Liskov không? => Nhiều người cho là có. Java ghi trong tài liệu rằng \`add\` là tùy chọn, nên đúng hợp đồng nhưng dễ gây bất ngờ.
- Lớp con kiểm tra tham số chặt hơn lớp cha thì có sao không? => Vi phạm. Code đang chạy đúng với lớp cha sẽ lỗi khi nhận lớp con. Chỉ được nới lỏng đầu vào, không được siết.
- Làm sao phát hiện vi phạm bằng test? => Viết một bộ test cho interface rồi chạy nó với mọi class cài đặt. Class nào đỏ là không thay thế được.
# solid-4
- Lombok \`@Builder\` có bẫy gì? => Quên field bắt buộc thì compiler không báo, và giá trị mặc định của field bị bỏ qua nếu thiếu \`@Builder.Default\`.
- Factory Method và Abstract Factory khác nhau thế nào? => Factory Method tạo một loại object. Abstract Factory tạo cả bộ object đi cùng nhau, ví dụ bộ client của một đối tác.
- Có record rồi thì còn cần Builder không? => Ít tham số thì không. Từ khoảng 5 tham số trở lên, nhất là nhiều cái cùng kiểu, Builder vẫn giúp khỏi truyền nhầm chỗ.
# solid-5
- \`@Transactional\` là Proxy hay Decorator? => Proxy: nó kiểm soát việc gọi method và bên gọi không biết có lớp bọc.
- Adapter khác hai cái này thế nào? => Adapter đổi interface này thành interface khác cho khớp, ví dụ bọc SDK của đối tác. Proxy và Decorator giữ nguyên interface.
- Tự viết Decorator trong Spring thế nào? => Class mới implements cùng interface, nhận bản gốc qua constructor bằng \`@Qualifier\`, và đặt \`@Primary\`. Ví dụ \`CachingRateClient\` bọc \`HttpRateClient\`.
# solid-6
- \`DispatcherServlet\` làm gì khi có request? => Tìm controller phù hợp, gọi qua adapter, nhận kết quả rồi đổi sang JSON. Lỗi thì chuyển cho bộ xử lý exception.
- \`JdbcTemplate\` là Template Method nhưng không bắt kế thừa, vì sao? => Nó nhận phần thay đổi qua callback như \`RowMapper\`. Cùng ý tưởng, nhưng dùng composition nên linh hoạt hơn.
- Security filter chain là pattern gì? => Chain of Responsibility: mỗi filter làm phần của mình rồi chuyển tiếp hoặc dừng lại.
# solid-7
- Cho một ví dụ kế thừa sai trong JDK? => \`Stack\` kế thừa \`Vector\` nên chèn được vào giữa, phá luật của ngăn xếp. \`Properties\` kế thừa \`Hashtable\` cũng vậy.
- \`BaseService\` chứa hàm dùng chung cho mọi service có hay không? => Dễ thành chỗ chứa đủ thứ, sửa một chỗ ảnh hưởng tất cả. Tách thành các class nhỏ rồi inject.
- Vậy khi nào kế thừa vẫn tốt? => Khi thật sự "là một" và lớp cha được thiết kế để kế thừa, như \`BaseEntity\` chứa ngày tạo, hoặc \`OncePerRequestFilter\`.
# solid-8
- Code cũ không có test thì refactor thế nào? => Viết test ghi lại hành vi hiện tại trước, kể cả chỗ có vẻ sai. Sau đó sửa từng bước nhỏ và chạy lại.
- Sếp nói không có thời gian refactor thì sao? => Dọn dần chỗ mình đang sửa, và nói bằng số: chỗ này gây mấy bug, mỗi lần sửa mất bao lâu. Không giấu việc lớn trong một task nhỏ.
- Lặp code hai chỗ có nên gộp ngay không? => Chưa chắc. Nếu hai chỗ thay đổi vì lý do khác nhau thì gộp sẽ hại. Hay chờ tới lần lặp thứ ba.
# solid-9
- Trước khi dùng pattern đó thì code ra sao? => Chuẩn bị sẵn một đoạn: \`switch\` theo loại đơn ở 4 chỗ, thêm loại mới phải sửa cả 4 và hay quên. Có "trước và sau" mới thuyết phục.
- Thêm một loại đơn mới giờ mất những bước nào? => Kể đúng thật: tạo một class, thêm giá trị enum, viết test. Người hỏi muốn biết bạn có làm thật không.
- Có lúc nào bạn dùng pattern rồi thấy thừa không? => Nên có một ví dụ thật, như làm factory cho thứ chỉ có một loại rồi gỡ bỏ. Biết khi nào không dùng được đánh giá cao.
- Nếu làm lại, bạn sửa gì? => Nêu một điểm cụ thể, ví dụ dùng enum làm key thay cho tên bean. Đừng trả lời "không sửa gì".
# solid-10
- \`@EventListener\` chạy cùng thread hay khác thread? => Mặc định cùng thread và cùng transaction. Listener ném lỗi thì nghiệp vụ chính cũng lỗi theo. Muốn tách thì \`AFTER_COMMIT\` kèm \`@Async\`.
- Khi nào \`ApplicationEvent\` không đủ, phải dùng Kafka? => Khi cần sang service khác hoặc không được mất. \`ApplicationEvent\` chỉ nằm trong bộ nhớ của một máy.
- Listener dùng nhiều có nhược điểm gì? => Khó lần theo luồng: đọc code không thấy ngay việc gì chạy tiếp. Đặt tên sự kiện rõ và để listener chung một chỗ.
# design-0
- 1 triệu người dùng mỗi ngày, mỗi người 10 request thì bao nhiêu request mỗi giây? => 10 triệu / 86.400 giây, khoảng 115 mỗi giây. Giờ cao điểm nhân 3-5 lần, tức khoảng 350-600.
- Người phỏng vấn im lặng thì bạn làm gì? => Nói ra giả định của mình và hỏi "em đi sâu vào phần này được không ạ". Họ muốn nghe cách nghĩ hơn là đáp án.
- Không biết một công nghệ họ hỏi thì sao? => Nói thật là chưa dùng, rồi nêu cái tương đương mình biết và cần tính chất gì từ nó.
# design-1
- User giữ ghế, đang thanh toán thì hết hạn giữ, xử lý thế nào? => Khi bắt đầu thanh toán thì gia hạn một lần. Tiền về mà ghế đã mất thì hoàn tiền tự động. Lúc xác nhận vẫn phải kiểm tra còn giữ ghế.
- Nhả ghế hết hạn bằng job hay cách khác? => Không cần chờ job: khi đặt, điều kiện là \`FREE\` hoặc \`HOLD\` đã quá hạn. Job chỉ để dọn cho sạch và cập nhật sơ đồ ghế.
- 100.000 người cùng vào lúc mở bán thì sao? => Cho xếp hàng ảo, mỗi lúc chỉ cho một số người vào. Cache sơ đồ ghế, giới hạn số lần bấm, chặn bot.
- Đặt 4 ghế cùng lúc, một ghế đã mất thì sao? => Làm trong một transaction, cập nhật theo thứ tự ID. Số dòng sửa được ít hơn 4 thì rollback hết và báo ghế nào mất.
- Vé tàu bán theo chặng, ghế trống ở nửa đường thì mô hình thế nào? => Chia tuyến thành các đoạn giữa hai ga. Unique theo \`(chuyến, ghế, đoạn)\`, đặt vé là giữ mọi đoạn đi qua.
# design-2
- Mã tăng dần có nhược điểm gì? => Đoán được link người khác và số lượng link. Xáo trộn ID trước khi đổi Base62, hoặc dùng chuỗi ngẫu nhiên.
- 7 ký tự Base62 chứa được bao nhiêu? => 62^7, khoảng 3.500 tỷ mã.
- Cùng một link gửi hai lần thì trả mã cũ hay mã mới? => Hỏi yêu cầu. Cần đếm riêng từng người thì mã mới. Muốn tiết kiệm thì lưu mã băm của URL có unique rồi trả mã cũ.
- Ngăn người ta dùng link rút gọn để lừa đảo thế nào? => Kiểm tra URL với danh sách đen lúc tạo, giới hạn số link mỗi người, cho báo cáo xấu và tắt link nhanh.
# design-3
- Tăng gấp đôi số máy app mà không nhanh hơn, vì sao? => Nút nghẽn ở chỗ khác, thường là DB. Thêm máy app còn thêm connection làm DB mệt hơn.
- Autoscale theo CPU có đủ không? => Không khi app chủ yếu chờ I/O, CPU thấp mà vẫn chậm. Nên thêm số request đang xử lý hoặc độ dài hàng đợi.
- File người dùng tải lên để ở đĩa của máy app thì sao? => Máy khác không thấy, máy bị thay là mất. Để ở S3, MinIO hoặc tương tự.
# design-4
- User sửa hồ sơ xong tải lại trang thấy dữ liệu cũ, xử lý sao? => Sau khi ghi, cho user đó đọc ở primary trong vài giây.
- Trong Spring chuyển đọc sang replica thế nào? => \`AbstractRoutingDataSource\` chọn theo \`readOnly\`, bọc thêm \`LazyConnectionDataSourceProxy\` để tới lúc chạy SQL mới lấy connection.
- Primary chết, đưa replica lên thay thì có mất dữ liệu không? => Đồng bộ kiểu bất đồng bộ thì có thể mất phần chưa kịp chép. Kiểu đồng bộ thì không mất nhưng ghi chậm hơn.
# design-5
- Partition bảng và sharding khác nhau thế nào? => Partition chia bảng trong cùng một DB server. Sharding chia ra nhiều server. Partition dễ hơn, nên thử trước.
- Shard theo \`userId\` mà cần xem báo cáo mọi user thì sao? => Phải hỏi mọi shard rồi gộp, rất chậm. Đẩy dữ liệu sang kho riêng cho báo cáo.
- Consistent hashing giải quyết gì? => Thêm một shard thì chỉ phải dời một phần nhỏ dữ liệu. Dùng \`hash % N\` thì đổi N là gần như dời hết.
- Tạo ID không trùng giữa các shard thế nào? => Snowflake (thời gian + mã máy + số thứ tự) hoặc UUIDv7. ID tự tăng của từng shard sẽ trùng nhau.
# design-6
- Đếm theo phút cố định (fixed window) có lỗ hổng gì? => Gửi hết hạn mức ở giây 59 và lần nữa ở giây 61 là gấp đôi trong 2 giây. Sliding window tránh được.
- \`INCR\` rồi \`EXPIRE\` tách rời có vấn đề gì? => App chết giữa hai lệnh thì key không bao giờ hết hạn, user bị chặn mãi. Gộp bằng Lua.
- Redis của rate limit chết thì cho qua hay chặn? => Thường cho qua để không tự làm sập, kèm giới hạn tạm trong bộ nhớ từng máy. Riêng đăng nhập, OTP thì cân nhắc chặn.
- Cả công ty dùng chung một IP thì sao? => Chặn theo IP sẽ oan nhiều người. Ưu tiên đếm theo user hoặc API key, IP chỉ dùng khi chưa đăng nhập và để ngưỡng cao hơn.
# design-7
- Có hệ thống "CA" không? => Trên nhiều máy thì không, vì mạng đứt là chuyện chắc sẽ xảy ra. Một máy đơn lẻ thì câu hỏi CAP không áp dụng.
- Lúc mạng bình thường thì đánh đổi gì? => Giữa độ trễ và tính nhất quán: chờ mọi bản sao ghi xong thì chậm, không chờ thì có thể đọc dữ liệu cũ. Đó là ý của PACELC.
- Redis Cluster nghiêng về phía nào? => Gần phía sẵn sàng: nhân bản bất đồng bộ nên lệnh ghi đã báo thành công vẫn có thể mất khi chuyển master.
# design-8
- Layer 4 và Layer 7 khác nhau thế nào? => Layer 4 chia theo IP và cổng, rất nhanh. Layer 7 đọc được HTTP nên chia theo đường dẫn, header, xử lý TLS.
- App nằm sau load balancer thì lấy IP thật của user thế nào? => Từ \`X-Forwarded-For\`, nhưng chỉ tin khi request đến từ proxy của mình, vì client tự ghi giả được.
- WebSocket qua load balancer cần chú ý gì? => Kết nối giữ lâu trên một máy: cần thời gian chờ dài, và dùng Redis Pub/Sub để gửi tin cho người đang nối ở máy khác.
- Health check nên kiểm tra gì? => App còn nhận request được không. Kiểm tra cả DB thì DB chập chờn sẽ làm mọi máy bị loại cùng lúc.
# prod-0
- Trung bình 200 ms vẫn đẹp mà user kêu chậm, vì sao? => Trung bình che mất nhóm chậm. Xem p95, p99 và tách theo API, theo khách hàng lớn.
- Chậm đúng vào mỗi giờ tròn thì nghi gì? => Job định kỳ chạy lúc đó, cache hết hạn đồng loạt, hoặc backup DB. So giờ chậm với lịch chạy.
- Trace cho thấy 2 giây trống không có span nào thì sao? => Có thể là chờ connection, chờ thread, GC dừng, hoặc code tính toán chưa được đo. Xem metric cùng lúc và thread dump.
- Khởi động lại thì hết chậm, coi như xong được chưa? => Chưa. Thường là rò bộ nhớ, rò connection hoặc cache phình, sẽ quay lại. Phải lấy dump trước khi khởi động lại.
# prod-1
- Server không có \`jstack\` thì làm sao? => Dùng \`jcmd <pid> Thread.print\`, hoặc \`kill -3 <pid>\` để in thread dump ra log. Container chỉ có JRE thì chuẩn bị sẵn actuator \`/threaddump\`, có khóa quyền.
- Regex nào làm CPU 100%? => Loại lồng lặp như \`(a+)+$\` gặp chuỗi dài không khớp, phải thử số lượng tổ hợp rất lớn. Giới hạn độ dài đầu vào và viết lại regex.
- Muốn thấy hàm nào tốn CPU nhất trên production thì dùng gì? => Java Flight Recorder hoặc async-profiler, tốn rất ít và ra flame graph.
# prod-2
- Pool 10 connection có quá ít không? => Thường là đủ hơn mọi người nghĩ. Mỗi query 10 ms thì 10 connection phục vụ khoảng 1.000 query mỗi giây. Quan trọng là giữ connection ngắn.
- 10 máy, mỗi máy pool 50, DB cho tối đa 200 thì sao? => Tổng 500, vượt giới hạn nên máy khởi động sau không kết nối được. Phải tính tổng, hoặc đặt PgBouncer ở giữa.
- \`Connection is not available, request timed out after 30000ms\` nghĩa là gì? => Chờ 30 giây mà không ai trả connection. Đó là \`connectionTimeout\` của HikariCP, nên hạ xuống vài giây để lỗi nhanh.
- \`maxLifetime\` nên đặt thế nào? => Ngắn hơn thời gian DB hoặc firewall tự cắt kết nối vài chục giây, nếu không sẽ gặp lỗi kết nối đã đóng.
# prod-3
- Không rollback được vì đã đổi DB thì sao? => Sửa tiến lên (hotfix) hoặc tắt tính năng bằng flag. Đây là lý do thay đổi DB phải tách riêng và tương thích ngược.
- Lỗi chỉ ở 1% user thì có rollback không? => Xem mức hại: mất tiền, sai dữ liệu thì rollback ngay dù ít. Lỗi hiển thị thì có thể sửa nhanh.
- Postmortem viết gì? => Mốc thời gian, ảnh hưởng, nguyên nhân gốc, vì sao không phát hiện sớm, việc phải làm có người nhận và hạn. Không đổ lỗi cho cá nhân.
# prod-4
- Che dữ liệu nhạy cảm trong log thế nào cho chắc? => Không log cả object, viết \`toString\` đã che, thêm bộ lọc ở Logback làm lưới cuối. Dựa vào việc "nhớ đừng log" là không đủ.
- Log quá nhiều có hại gì? => Tốn tiền lưu, khó tìm, và ghi log đồng bộ làm chậm app. Vòng lặp nghìn dòng chỉ nên log tổng kết.
- Cần xem DEBUG trên production mà không khởi động lại thì sao? => Đổi mức log lúc đang chạy qua actuator \`/loggers\`, xong nhớ đổi lại.
- Vì sao nên log dạng JSON? => Tìm và lọc theo field được ngay trên Loki hoặc ELK, không phải tách chuỗi bằng regex.
# prod-5
- Vì sao không đặt \`userId\` làm label của Prometheus? => Mỗi giá trị tạo một chuỗi số liệu riêng, triệu user là Prometheus hết RAM. Thứ đó để ở log hoặc trace.
- Counter, gauge, histogram khác nhau thế nào? => Counter chỉ tăng (số request). Gauge lên xuống (số connection đang dùng). Histogram chia khoảng để tính p95.
- Lấy trung bình p95 của 5 máy được không? => Không, kết quả sai. Phải cộng các khoảng của histogram từ 5 máy rồi mới tính p95 chung.
# prod-6
- SLI, SLO, SLA khác nhau thế nào? => SLI: số đo thật. SLO: mục tiêu nội bộ, ví dụ 99,9% request dưới 500 ms. SLA: cam kết với khách, vi phạm phải đền.
- Đêm chỉ có 10 request, 1 lỗi là 10% thì có báo không? => Không nên. Thêm điều kiện số request tối thiểu, hoặc cảnh báo theo số lỗi tuyệt đối.
- Chính hệ thống giám sát chết thì ai báo? => Cần một kiểm tra từ bên ngoài, và cảnh báo kiểu "không nhận được tín hiệu" (dead man's switch).
# prod-7
- Trong thread dump, \`BLOCKED\` và \`WAITING\` khác nhau thế nào? => \`BLOCKED\`: chờ vào khối \`synchronized\` đang có người giữ. \`WAITING\`: chờ được gọi dậy, như chờ connection hoặc \`Future\`.
- 200 thread Tomcat đều đứng ở \`socketRead\` thì kết luận gì? => Đều đang chờ một nơi bên ngoài trả lời. Nhìn các dòng dưới để biết là API nào hoặc DB, rồi đặt timeout.
- Vì sao health check vẫn xanh khi app treo? => Nếu cổng quản lý dùng pool thread riêng thì nó vẫn trả lời. Nên giám sát thêm số thread bận và độ trễ thật.
# prod-8
- Lỗi chỉ xảy ra khi có 2 máy trở lên thì nghi gì? => Trạng thái để trong bộ nhớ máy: session, cache cục bộ, khóa \`synchronized\`, job chạy hai lần.
- Lệch 7 tiếng giữa máy mình và server thì sao? => Server chạy giờ UTC. Lưu bằng \`Instant\` hoặc UTC, chỉ đổi sang giờ Việt Nam khi hiển thị.
- Lỗi vài ngày mới có một lần thì bắt thế nào? => Thêm log và metric đúng chỗ nghi, đặt cảnh báo khi gặp để lấy dump ngay, và viết test nhiều thread để ép lỗi xảy ra.
# prod-9
- Không có bảng lịch sử thì khôi phục thế nào? => Dựng bản sao từ backup kèm nhật ký tới ngay trước lúc chạy sai (point-in-time recovery), rồi lấy riêng các dòng bị ảnh hưởng.
- Sau khi chạy sai, user đã sửa tiếp vài dòng thì sao? => Không ghi đè hết bằng dữ liệu cũ. So từng dòng, dòng nào đã có thay đổi mới thì xem riêng.
- Có nên phục hồi cả DB từ backup không? => Rất hiếm, vì mất mọi giao dịch sau đó. Chỉ sửa phần sai.
# prod-10
- Thư viện nào đọc Excel mà không nạp hết vào RAM? => Apache POI bản SAX (event model), FastExcel hoặc tương tự. \`XSSFWorkbook\` nạp cả file, 100.000 dòng dễ hết bộ nhớ.
- Kiểm tra mã sản phẩm có tồn tại cho 100.000 dòng thế nào? => Gom mã theo lô rồi query \`IN\` một lần, hoặc nạp sẵn vào \`Map\` nếu danh mục nhỏ. Không query từng dòng.
- App khởi động lại khi đang chạy dở thì sao? => Lưu tiến độ theo lô trong DB, khởi động lại thì chạy tiếp từ lô chưa xong. Upsert theo khóa nghiệp vụ để không trùng.
- User đổi đuôi file độc thành \`.xlsx\` thì sao? => Kiểm tra nội dung thật chứ không tin đuôi file, giới hạn dung lượng cả khi giải nén (zip bomb), và lưu ngoài thư mục web.
# work-0
- Hệ thống có bao nhiêu người dùng, giờ cao điểm bao nhiêu request? => Chuẩn bị số thật hoặc ước lượng có cách tính. Nói "em ước khoảng..." kèm lý do tốt hơn là không biết.
- Vì sao chọn kiến trúc và công nghệ đó? => Nêu lý do thật, kể cả "team đã quen". Thêm một nhược điểm bạn thấy khi dùng.
- Nếu bỏ bạn ra khỏi dự án thì thiếu gì? => Câu này dò phần bạn làm thật. Nêu một, hai module bạn tự thiết kế hoặc chịu trách nhiệm chính.
- Nếu làm lại từ đầu, bạn đổi gì? => Chọn một điểm cụ thể và lý do, ví dụ thêm trace từ đầu. Cho thấy bạn có nhìn lại việc mình làm.
# work-1
- Mất bao lâu để tìm ra, và vì sao lâu vậy? => Nói thật, kể cả lúc đi sai hướng. Quan trọng là bạn loại trừ từng giả thuyết bằng gì.
- Vì sao test không bắt được bug đó? => Ví dụ: chỉ xảy ra khi nhiều request cùng lúc, mà test chạy tuần tự. Kể luôn test đã bổ sung.
- Đảm bảo nó không quay lại bằng cách nào? => Test tái hiện, cảnh báo cho dấu hiệu sớm, và kiểm tra các chỗ khác có cùng cách viết.
# work-2
- Admin sửa quy trình khi có đơn đang chạy thì sao? => Đơn cũ chạy theo phiên bản cũ, đơn mới theo bản mới. Vì vậy sửa là tạo phiên bản mới, không ghi đè.
- Một bước cần 3 người, đủ 2 người duyệt là qua, làm thế nào? => Bước có cấu hình số người tối thiểu. Mỗi lần duyệt ghi một dòng, khóa đơn rồi đếm lại để tránh hai người cùng lúc đẩy qua hai lần.
- Điều kiện như "trên 50 triệu thì thêm giám đốc" để ở đâu? => Trong cấu hình bước (field, phép so sánh, giá trị), code đọc và đánh giá. Tránh cho admin nhập biểu thức chạy tự do.
- Vì sao không dùng sẵn Camunda hay Flowable? => Nên dùng khi quy trình rất phức tạp hoặc cần vẽ sơ đồ. Quy trình tuần tự vài bước thì tự làm nhẹ hơn, đỡ phải học và vận hành.
- Lấy danh sách "đơn chờ tôi duyệt" cho nhanh thế nào? => Có bảng việc cần làm: \`(người duyệt, đơn, trạng thái)\` và index theo người duyệt với trạng thái. Không tính lại từ cấu hình mỗi lần mở.
# work-3
- Một người duyệt, một người từ chối cùng lúc thì ai thắng? => Ai ghi trước thắng, người sau nhận thông báo đơn đã xử lý. Không có chuyện gộp hai kết quả.
- Dùng \`@Version\` thì chỗ nào trả 409? => Bắt \`ObjectOptimisticLockingFailureException\` ở \`@RestControllerAdvice\`. Lỗi có thể ném lúc commit nên \`try/catch\` trong service không thấy.
- Duyệt hàng loạt 50 đơn, có 2 đơn đụng nhau thì sao? => Mỗi đơn một transaction, trả về đơn nào xong, đơn nào lỗi. Đừng để 2 đơn làm hỏng cả 48 đơn.
- Viết test cho trường hợp này thế nào? => Hai thread cùng gọi duyệt, dùng \`CountDownLatch\` để chạy cùng lúc. Kiểm tra đúng một bên thành công và lịch sử chỉ có một dòng.
# work-4
- App chết ngay sau commit, trước khi gửi thì sao? => \`AFTER_COMMIT\` sẽ mất thông báo đó. Đây là lý do việc quan trọng phải dùng outbox.
- Trong listener \`AFTER_COMMIT\` mà ghi DB thì có lưu không? => Dễ không lưu, vì transaction cũ đã kết thúc. Phải mở mới bằng \`REQUIRES_NEW\` hoặc chạy \`@Async\`.
- Gửi lại sau 2 giờ thì thông báo còn đúng không? => Có thể đơn đã đổi trạng thái. Worker nên kiểm tra lại trạng thái trước khi gửi, hoặc đặt hạn cho thông báo.
# work-5
- Idempotency key do ai tạo, lúc nào? => Client tạo khi mở form, gửi lại vẫn dùng key đó. Tạo mới lúc bấm nút thì hai lần bấm là hai key, vô dụng.
- User thật sự muốn gửi hai đơn giống nhau thì sao? => Mở form mới là có key mới, nên được. Vì vậy không nên chặn chỉ vì nội dung giống nhau.
- Kiểm tra trùng bằng \`SELECT\` trước khi \`INSERT\` có đủ không? => Không, hai request cùng lúc đều thấy chưa có. Phải có unique và bắt lỗi trùng.
# work-6
- Sau đó giải pháp của leader gây lỗi thật thì bạn làm gì? => Tập trung sửa trước, không nói "em đã bảo rồi". Sau đó dùng rủi ro đã ghi để rút kinh nghiệm chung.
- Giải pháp đó có lỗ hổng bảo mật nghiêm trọng thì vẫn làm theo à? => Không im lặng. Nêu rõ hậu quả bằng văn bản và nhờ người có chuyên môn xem. Khác ý về cách làm thì theo, gây hại thì phải dừng lại hỏi.
- Kể một lần bạn sai và đổi ý? => Chuẩn bị sẵn một chuyện thật. Cho thấy bạn đổi ý vì dữ liệu, không phải vì ngại.
# work-7
- Leader nói "cứ cố đi, không lùi được" thì sao? => Đưa danh sách theo ưu tiên và hỏi bỏ phần nào. Thời gian cố định thì phạm vi phải co lại.
- Bạn ước lượng thời gian thế nào? => Chia việc nhỏ tới nửa ngày, một ngày, cộng phần test, review, sửa lỗi. So với lần trước làm việc tương tự.
- Đã từng trễ thật chưa? => Kể thật một lần: vì sao, báo lúc nào, sau đó đổi cách làm gì. Nói "chưa bao giờ" nghe khó tin.
# work-8
- Khách đổi yêu cầu khi đã code xong 80% thì sao? => Tính phần phải bỏ và thời gian thêm, đưa hai lựa chọn: ra bản hiện tại trước rồi sửa sau, hoặc lùi ngày. Người quyết định chọn.
- BA và khách nói khác nhau thì nghe ai? => Không tự chọn. Kéo hai bên vào một trao đổi chung với ví dụ cụ thể, rồi ghi lại điều chốt.
- Hỏi mà mãi không ai trả lời thì làm gì? => Ghi giả định của mình, báo "em sẽ làm theo hướng này nếu không có ý kiến trước thứ Năm", làm phần không phụ thuộc trước.
# work-9
- Người được ủy quyền cũng nghỉ thì sao? => Giới hạn chuỗi ủy quyền một cấp để tránh vòng lặp. Quá hạn thì chuyển cấp trên hoặc báo admin.
- Người duyệt nghỉ việc luôn thì đơn cũ thế nào? => Có chức năng cho admin chuyển việc sang người khác, ghi lịch sử ai chuyển và lý do. Khóa tài khoản phải kiểm tra còn đơn chờ không.
- Nên ủy quyền cho người hay cho chức vụ? => Gán bước duyệt theo chức vụ và phòng ban thì đổi người không phải sửa quy trình. Ủy quyền tạm thời thì theo người.
- Hết hạn ủy quyền giữa lúc đơn đang mở thì sao? => Kiểm tra lại quyền ngay lúc bấm duyệt, không dựa vào lúc mở trang.
# ext-0
- Vì sao phải lưu mã giao dịch trước khi gọi? => App chết ngay sau khi gọi thì vẫn còn mã để tra. Không lưu trước là mất dấu một giao dịch có thể đã trừ tiền.
- Tra cứu trả "không tìm thấy" thì coi là thất bại được chưa? => Chưa ngay, có thể họ chưa kịp ghi. Chờ và tra lại vài lần, theo thời hạn đối tác quy định rồi mới kết luận.
- User sốt ruột bấm thanh toán lại thì sao? => Đơn đang có giao dịch chờ thì không tạo giao dịch mới, hiện "đang kiểm tra kết quả".
- Đối soát thấy đối tác đã trừ tiền mà mình ghi thất bại thì sao? => Cập nhật theo đối tác: hoàn thành đơn nếu còn giao được, không thì hoàn tiền. Ghi lịch sử và tìm vì sao lệch.
# ext-1
- Read timeout 5 giây thì request có thể kéo dài hơn 5 giây không? => Có. Với nhiều client, nó tính khoảng lặng giữa hai lần nhận dữ liệu. Đối tác nhả từng chút thì kéo dài mãi, nên cần thêm timeout tổng.
- Vì sao connect timeout đặt ngắn được? => Mở kết nối chỉ mất vài lượt đi lại trên mạng. Quá 2-3 giây thường là máy kia chết hoặc bị firewall chặn.
- Đối tác có API báo cáo mất 60 giây thì sao? => Tách client riêng với timeout dài và số luồng giới hạn, chạy nền. Đừng nâng timeout chung cho mọi API.
# ext-2
- Vì sao 500 không nằm trong danh sách nên retry? => 500 có thể là lỗi cố định và có thể đã xử lý một phần. Chỉ retry khi thao tác idempotent và đối tác nói là lỗi tạm thời.
- Exponential backoff cụ thể là gì? => Chờ 1 giây, rồi 2, rồi 4, có mức trần, cộng thêm ngẫu nhiên để không dồn cùng lúc.
- \`GET\` có luôn retry an toàn không? => Về nguyên tắc có, vì chỉ đọc. Nhưng vài đối tác dùng \`GET\` để thay đổi dữ liệu, nên đọc kỹ tài liệu.
- Retry trong request của user hay chạy nền? => Trong request chỉ nên thử thêm một lần, tổng thời gian ngắn. Cần thử lâu thì đưa ra nền.
# ext-3
- Bulkhead bằng semaphore và bằng thread pool khác nhau thế nào? => Semaphore chỉ đếm, chạy trên thread hiện tại, nhẹ. Thread pool tách hẳn nên bỏ chờ được, nhưng tốn thread và mất context.
- Đặt giới hạn bao nhiêu request cùng lúc? => Số request mỗi giây × thời gian trả lời. Ví dụ 50 mỗi giây × 0,2 giây = 10, cộng dư thành khoảng 20.
- Vượt giới hạn thì trả gì cho user? => Báo bận ngay (503) hoặc dữ liệu dự phòng. Xếp hàng chờ lâu là quay lại vấn đề cũ.
- Connection pool của HTTP client có liên quan không? => Có. Một pool chung cho mọi đối tác thì đối tác chậm chiếm hết. Đặt giới hạn theo từng địa chỉ (\`maxPerRoute\`).
# ext-4
- Gọi API xong, transaction thứ hai cập nhật bị lỗi thì sao? => Bản ghi còn ở trạng thái chờ. Job quét lại sẽ tra kết quả từ đối tác rồi cập nhật.
- API chỉ để đọc thì gọi trong transaction được không? => Không sai dữ liệu nhưng vẫn giữ connection. Gọi trước khi mở transaction rồi truyền kết quả vào.
- Method không có \`@Transactional\` nhưng vẫn giữ connection khi gọi API, vì sao? => Vì open-in-view đang bật: đã query một lần thì connection giữ tới hết request. Tắt nó đi.
- Chia 3 bước như vậy mà viết chung một class thì có chạy đúng không? => Cẩn thận tự gọi trong cùng class làm mất transaction. Dùng \`TransactionTemplate\` hoặc tách bean.
# ext-5
- Không có header \`Retry-After\` thì chờ bao lâu? => Dùng exponential backoff kèm ngẫu nhiên, và giảm tốc độ gửi chung chứ không chỉ request đó.
- Việc gấp và việc nền dùng chung hạn mức thì sao? => Tách hai hàng đợi, giữ riêng một phần hạn mức cho request của người dùng, phần còn lại mới cho job.
- 429 có nên làm mở circuit breaker không? => Tùy. Đối tác vẫn khỏe, nên xử lý bằng giảm tốc. Nhưng nhận 429 liên tục thì tạm ngừng cũng hợp lý.
# ext-6
- Tích 50.000 yêu cầu chờ gửi bù, khi họ sống lại thì gửi thế nào? => Gửi từ từ theo hạn mức, tăng dần. Ưu tiên việc còn giá trị, bỏ việc đã quá hạn, và vẫn dùng idempotency key.
- Dữ liệu cache cũ 5 tiếng có được dùng không? => Hỏi nghiệp vụ. Danh mục, địa chỉ thì được. Tỷ giá, hạn mức tín dụng thì không.
- Làm sao biết đối tác đã sống lại? => Trạng thái nửa mở của circuit breaker tự thử vài request. Có thể thêm job gọi API kiểm tra nhẹ.
# ext-7
- Request giữ lock đi xin token rồi chết thì sao? => Lock phải có thời hạn ngắn, hết hạn thì request khác xin. Các request chờ cũng phải có giới hạn thời gian.
- Token mới vẫn nhận 401 thì sao? => Dừng ngay, không lặp. Có thể sai secret, bị thu hồi quyền hoặc lệch giờ. Báo lỗi cấu hình và cảnh báo.
- Lưu token đối tác trên Redis có an toàn không? => Chấp nhận được nếu Redis có mật khẩu, TLS, nằm mạng nội bộ. Nhạy cảm hơn thì mã hóa trước khi lưu. Không in ra log.
# ext-8
- Lưu event xong trả 200, app chết trước khi xử lý thì sao? => Event đã nằm trong DB ở trạng thái chưa xử lý, job nền sẽ làm tiếp. Vì vậy phải lưu trước khi trả 200.
- Đối tác không gửi event ID thì chống trùng bằng gì? => Ghép mã giao dịch với trạng thái làm khóa unique, hoặc băm nội dung.
- Webhook tới trước cả khi mình lưu xong đơn thì sao? => Có thể xảy ra. Lưu event lại rồi thử ghép sau, hoặc trả lỗi để họ gửi lại. Tốt nhất là lưu đơn trước khi gọi họ.
- Đang xử lý event thì chính event đó tới lần nữa? => Unique chặn lần lưu thứ hai. Lúc xử lý thì khóa dòng hoặc cập nhật có điều kiện trạng thái.
# ext-9
- Vì sao không parse JSON rồi tính chữ ký trên object? => Parse rồi ghi lại có thể đổi thứ tự field, khoảng trắng, cách viết số, nên chữ ký không khớp. Phải dùng đúng byte gốc.
- Vì sao không so bằng \`equals()\`? => \`equals\` dừng ở ký tự sai đầu tiên, kẻ xấu đo thời gian để dò dần. \`MessageDigest.isEqual\` luôn chạy hết.
- Đổi secret của webhook không gián đoạn thế nào? => Trong thời gian chuyển, chấp nhận chữ ký của cả hai secret, xong thì bỏ cái cũ.
- Lệch giờ giữa hai server thì kiểm tra timestamp thế nào? => Cho phép lệch khoảng 5 phút và đồng bộ giờ bằng NTP. Trong khoảng đó chống gửi lại bằng event ID.
# ext-10
- Job quét và webhook cùng cập nhật một giao dịch thì sao? => Cập nhật có điều kiện \`WHERE status = 'PENDING'\`. Bên nào tới trước làm, bên sau thấy 0 dòng thì bỏ qua.
- Quét bảng hàng triệu giao dịch mỗi phút có nặng không? => Tạo index chỉ cho dòng đang chờ, lấy từng lô nhỏ. Số dòng chờ thường rất ít.
- Hỏi mãi vẫn chờ thì tới bao giờ? => Giãn dần khoảng hỏi, đặt thời hạn cuối theo quy định của đối tác, quá hạn thì chuyển người xử lý chứ không tự coi là thất bại.
# ext-11
- Bỏ qua field lạ trong Jackson cấu hình thế nào? => \`FAIL_ON_UNKNOWN_PROPERTIES = false\`, Spring Boot đã đặt sẵn. Với Jackson 2, \`ObjectMapper\` tự tạo thì mặc định vẫn báo lỗi.
- Field bắt buộc bỗng bị \`null\` thì nên lỗi hay cho qua? => Lỗi ngay ở adapter với thông báo rõ. Cho qua thì sai dữ liệu lan vào trong, khó tìm hơn nhiều.
- Enum lạ đưa về \`UNKNOWN\` rồi làm gì tiếp? => Không tự đoán. Giữ trạng thái cũ, lưu giá trị gốc, cảnh báo để người xem.
# ext-12
- Body trả về trang HTML thay vì JSON thì sao? => Thường là proxy hoặc trang bảo trì. Bắt lỗi parse, log vài trăm ký tự đầu, coi là lỗi tạm thời.
- Có hàng trăm mã lỗi thì ánh xạ thế nào? => Một bảng ánh xạ về vài nhóm: do người dùng, tạm thời, cấu hình. Mã chưa biết thì xếp vào nhóm không retry và cảnh báo.
- Nên hiện thông báo lỗi của đối tác cho user không? => Không hiện nguyên văn. Đổi sang câu dễ hiểu của mình, giữ mã gốc trong log để tra.
# ext-13
- Đang lấy trang 50 thì dữ liệu bên kia thay đổi, có sót không? => Phân trang theo số trang thì có thể sót hoặc lặp. Dùng cursor hoặc sắp theo \`(updatedAt, id)\`.
- Phát hiện bản ghi đã bị xóa bên kia thế nào? => Nhờ họ có cờ xóa hoặc sự kiện xóa. Không có thì định kỳ lấy toàn bộ ID để so, và có ngưỡng chặn nếu số bị xóa bất thường.
- Vì sao phải lấy lùi vài phút? => Đồng hồ hai bên lệch, và có bản ghi commit muộn với \`updatedAt\` cũ hơn mốc đã lấy.
- Hai lần chạy job chồng lên nhau thì sao? => Dùng khóa như ShedLock để lần sau bỏ qua, và cảnh báo khi một lần chạy lâu hơn chu kỳ.
# ext-14
- Đối soát lúc nào để không báo lệch nhầm? => Chỉ so giao dịch đã ổn định, ví dụ cũ hơn 30 phút hoặc của ngày hôm trước. Chú ý hai bên cắt ngày theo múi giờ nào.
- Lệch vài đồng do làm tròn thì sao? => Tìm hiểu cách làm tròn của hai bên và thống nhất. Dùng \`BigDecimal\`, không dùng \`double\`. Có thể đặt ngưỡng cho phép nhưng vẫn ghi lại.
- So 1 triệu dòng giữa hai file thế nào cho nhanh? => Nạp file vào bảng tạm rồi \`FULL OUTER JOIN\` theo mã giao dịch. So tổng tiền từng ngày trước, ngày nào lệch mới đi vào chi tiết.
# ext-15
- 100 người cùng mở màn hình thì có bao nhiêu lời gọi? => 500 lời gọi cùng lúc, thread pool và hạn mức đối tác có thể cạn. Cần cache, giới hạn số luồng, và gộp request giống nhau.
- API phụ lỗi thì giao diện nên hiện gì? => Hiện phần có được, chỗ thiếu ghi "chưa tải được" và nút thử lại. Không để số 0, vì người xem hiểu là dữ liệu thật.
- Có thể để frontend tự gọi 5 API không? => Được nếu là API của mình, mỗi phần hiện dần. Với API đối tác thì không, vì lộ key và không kiểm soát được hạn mức.
# ext-16
- \`WebClient\` rồi gọi \`.block()\` có sao không? => Trong app Spring MVC thì chạy được nhưng thừa, dùng \`RestClient\` gọn hơn. Trong app WebFlux thì nguy hiểm vì chặn thread chính.
- \`RestTemplate\` mặc định có timeout không? => Cấu hình đơn giản mặc định thì không giới hạn. Phải đặt trong request factory hoặc qua builder của Spring Boot.
- Vì sao không tạo client mới cho mỗi lần gọi? => Mất kết nối đang mở sẵn, lần nào cũng phải bắt tay TCP và TLS lại, có thể hết cổng. Tạo một lần làm bean dùng chung.
- Spring có cách khai báo interface như Feign không? => Có, HTTP Interface với \`@HttpExchange\` từ Spring 6, chạy trên \`RestClient\` hoặc \`WebClient\`.
# ext-17
- Chưa có request ID của đối tác thì sao? => Gửi kèm mã của mình trong header mỗi lần gọi và nhờ họ ghi lại. Từ đó về sau hai bên tra theo một mã.
- Họ nói không nhận được request nào thì kiểm tra gì? => Log lỗi kết nối, DNS ra IP nào, IP đi ra của mình có trong danh sách cho phép không, chứng chỉ, proxy ở giữa.
- Kiểm tra lại thì lỗi thật do phía mình thì sao? => Nhận ngay, báo phạm vi ảnh hưởng và thời gian sửa. Giữ uy tín quan trọng hơn thắng một lần tranh luận.
# ext-18
- Key bị lộ lên GitHub thì làm gì đầu tiên? => Thu hồi và đổi key ngay, rồi xem log xem có ai dùng không. Xóa commit làm sau, vì bot quét được trong vài phút.
- App đọc key lúc khởi động, đổi key có phải khởi động lại không? => Có, thường làm rolling restart. Muốn không phải làm vậy thì đọc lại từ Vault định kỳ.
- Làm sao để không ai lỡ commit secret? => Quét bằng gitleaks ở pre-commit và trong CI, bật secret scanning của GitHub.
# ext-19
- Bản giả lập đúng hết mà nối thật vẫn lỗi, hay do đâu? => Xác thực, chứng chỉ, định dạng ngày giờ, mã hóa tiếng Việt, giá trị \`null\`, giới hạn tốc độ. Nên thử thật sớm dù chỉ một API.
- Tài liệu đối tác sơ sài thì sao? => Gửi danh sách câu hỏi cụ thể kèm ví dụ request và response, nhờ họ xác nhận bằng văn bản.
- Làm sao lên production an toàn khi chưa thử nhiều? => Để sau feature flag, bật cho nhóm nhỏ trước, theo dõi sát và có cách tắt ngay.
# ext-20
- Interface chung mà hai bên khác tính năng thì sao? => Chỉ đưa phần nghiệp vụ mình cần vào interface. Phần riêng xử lý trong adapter, không để lộ kiểu dữ liệu của đối tác ra ngoài.
- Khi nào chuyển về nhà cung cấp chính? => Tự thử vài request, ổn định một lúc mới chuyển dần. Chuyển qua lại liên tục còn tệ hơn.
- Bên dự phòng lâu không dùng thì có chắc chạy không? => Không. Cho một phần nhỏ traffic thật chạy qua thường xuyên để biết nó còn sống, key còn hạn.
# ext-21
- Kiểm tra IP xong mới gọi, kẻ xấu lách thế nào? => DNS rebinding: lúc kiểm tra trả IP tốt, lúc gọi trả IP nội bộ. Phải kết nối tới đúng IP đã kiểm tra.
- Chặn chuỗi \`127.0.0.1\` và \`localhost\` là đủ chưa? => Không, còn nhiều cách viết khác: \`0.0.0.0\`, IPv6 \`::1\`, số thập phân. Phải phân giải ra IP rồi kiểm tra dải.
- Chỉ trả "thành công hay thất bại" cho user thì còn rủi ro không? => Còn, vẫn dò được cổng nội bộ nào đang mở qua kết quả và thời gian. Vẫn phải chặn từ đầu.
- Tính năng nào hay dính lỗi này? => Nhập ảnh từ link, xem trước link, webhook do khách cấu hình, xuất PDF từ HTML.
# hr-0
- Trong các dự án đó, bạn tự hào nhất về điều gì? => Chọn một việc bạn tự làm và có kết quả đo được. Chuẩn bị chi tiết để trả lời thêm hai, ba câu về nó.
- Vì sao bạn hợp với vị trí này? => Lấy hai yêu cầu trong tin tuyển dụng, ghép với hai việc bạn đã làm. Đừng nói chung chung "em ham học hỏi".
- Đồng nghiệp nhận xét bạn thế nào? => Nêu một điểm tốt và một điểm được góp ý, kèm tình huống ngắn. Nói thật vì họ có thể hỏi người tham khảo.
# hr-1
- Công ty hiện tại tăng lương giữ lại thì sao? => Trả lời theo lý do bạn vừa nói. Nếu lý do là muốn việc khác thì tăng lương không giải quyết được.
- Bạn đã nói với sếp điều mình muốn chưa? => Họ muốn biết bạn có thử giải quyết trước khi đi không. Kể ngắn gọn, không chê ai.
- Vì sao chọn công ty này? => Tìm hiểu trước sản phẩm, công nghệ, và nêu một điểm cụ thể khớp với điều bạn muốn.
# hr-2
- Điểm yếu đó từng gây hậu quả gì chưa? => Kể một lần nhỏ, thật, và điều đã thay đổi sau đó. Trả lời "chưa" làm câu trước kém thật.
- Làm sao biết bạn đang tiến bộ? => Đưa dấu hiệu đo được, ví dụ độ lệch giữa ước lượng và thực tế giảm dần.
- Bạn nhận góp ý khó nghe thế nào? => Hỏi ví dụ cụ thể, cảm ơn, sửa một điều trước. Kèm một lần thật.
# hr-3
- Bên mình chỉ trả được thấp hơn mức đó thì sao? => Hỏi tổng thu nhập, kỳ xét lương, phụ cấp. Biết trước mức thấp nhất mình nhận, và có thể xin thời gian suy nghĩ.
- Mức hiện tại của bạn là bao nhiêu? => Bạn có quyền không nói con số chính xác. Có thể hướng về mức mong muốn theo vị trí mới. Đã nói thì phải nói thật.
- Vì sao bạn xứng đáng mức đó? => Dựa vào mặt bằng, kỹ năng khớp yêu cầu và kết quả đã làm. Không dựa vào chi phí sinh hoạt.
# hr-4
- Bạn muốn theo hướng kỹ thuật hay quản lý? => Nói thật hướng đang nghiêng về và lý do. Chưa chắc thì nói muốn vững kỹ thuật trước, rồi thử hướng dẫn người mới.
- Bạn đang tự học gì? => Nêu một thứ kèm sản phẩm hoặc ghi chú cho xem được. Chuẩn bị bị hỏi sâu về chính nó.
- Công việc ở đây không đúng hướng đó thì sao? => Hỏi lại công việc thật của vị trí. Nói phần nào vẫn khớp, đừng hứa cho qua.
# hr-5
- Hỏi gì để biết team có làm việc tốt không? => "Lần gần nhất hệ thống gặp sự cố, team xử lý thế nào?" Cách trả lời cho thấy có đổ lỗi hay không.
- Có nên hỏi về OT không? => Nên, bằng cách trung tính: "Giai đoạn cao điểm team thường làm thêm bao nhiêu và tính thế nào ạ?"
- Kết thúc buổi phỏng vấn nên hỏi gì? => Hỏi bước tiếp theo và khi nào có kết quả. Có thể hỏi thêm họ còn băn khoăn gì về mình để giải thích ngay.
# other-0
- \`sessionStorage\` có an toàn hơn \`localStorage\` không? => Gần như không. Nó mất khi đóng tab nên thời gian lộ ngắn hơn, nhưng JavaScript vẫn đọc được, dính XSS là vẫn mất token.
- Dùng cookie thì chống CSRF thế nào? => Đặt \`SameSite=Lax\` hoặc \`Strict\` để trang khác gửi request thì cookie không đi kèm. Giới hạn \`Path\` của cookie vào đúng API làm mới token. Cần \`SameSite=None\` thì thêm CSRF token và kiểm tra \`Origin\`.
- Trong Spring Boot, trả refresh token qua cookie viết thế nào? => Tạo bằng \`ResponseCookie.from("refresh_token", token)\` rồi đặt \`httpOnly(true)\`, \`secure(true)\`, \`sameSite("Strict")\`, \`path\`, \`maxAge\`, và gắn vào header \`Set-Cookie\`.
- Frontend và backend khác domain thì cookie có gửi không? => Khác site thì phải đặt \`SameSite=None; Secure\`, frontend gọi kèm \`credentials\`, backend bật \`allowCredentials\` và ghi rõ origin, không dùng \`*\`. Trình duyệt vẫn có thể chặn cookie bên thứ ba, nên tốt nhất để chung một domain gốc.
- App mobile thì lưu token ở đâu? => Kho bảo mật của hệ điều hành: Keychain trên iOS, Keystore trên Android. Không ghi thẳng vào \`SharedPreferences\` hay file thường.
# backend-0
- API và endpoint khác nhau thế nào? => API là cả bộ quy ước. Endpoint là một địa chỉ cụ thể trong đó, ví dụ \`GET /users/1\`.
- API có nhất thiết phải chạy qua HTTP không? => Không. Các method của \`List\` trong Java cũng là API. Trong web, nói API thường là nói HTTP API; ngoài ra có gRPC, GraphQL.
- Làm sao để bên khác biết cách dùng API của bạn? => Viết tài liệu theo OpenAPI, với Spring Boot thì \`springdoc\` sinh từ code. Ghi rõ dữ liệu gửi, dữ liệu trả, mã lỗi và ví dụ.
# backend-1
- Stateless có lợi gì? => Request vào máy nào cũng xử lý được, nên thêm server rất dễ và một máy chết không làm mất trạng thái.
- Hành động không phải thêm, sửa, xóa, như duyệt đơn, thì đặt URL thế nào? => Có thể dùng \`POST /orders/1/approve\`, hoặc coi lần duyệt là tài nguyên: \`POST /orders/1/approvals\`. Quan trọng là cả dự án làm giống nhau.
- REST khác GraphQL ở đâu? => REST có nhiều endpoint, mỗi cái trả dữ liệu cố định. GraphQL thường có một endpoint, client tự chọn field cần lấy, đổi lại khó cache và khó kiểm soát truy vấn nặng hơn.
# backend-2
- Xóa mềm là gì, khi nào dùng? => Không xóa dòng mà đánh dấu \`deleted_at\`. Dùng khi cần khôi phục hoặc giữ lịch sử. Đổi lại mọi câu truy vấn phải lọc, và ràng buộc unique phải tính cả dòng đã xóa.
- API danh sách có 1 triệu dòng thì trả thế nào? => Luôn phân trang và giới hạn số dòng tối đa mỗi trang. Dữ liệu lớn hoặc cuộn liên tục thì phân trang theo khóa thay cho \`OFFSET\`.
- Hai người cùng sửa một bản ghi thì sao? => Người lưu sau ghi đè người trước. Dùng \`@Version\` để phát hiện, trả 409 và yêu cầu tải lại.
# backend-3
- TLS bắt tay diễn ra thế nào? => Server gửi chứng chỉ, trình duyệt kiểm tra. Hai bên trao đổi khóa để cùng tính ra một khóa bí mật chung, rồi dùng khóa đó mã hóa đối xứng dữ liệu vì nhanh hơn nhiều.
- Dùng HTTPS rồi có cần băm mật khẩu nữa không? => Có. HTTPS chỉ bảo vệ trên đường truyền. Lưu trong DB vẫn phải băm bằng BCrypt, phòng khi DB bị lộ.
- HTTPS thường được giải mã ở đâu trong hệ thống? => Thường ở load balancer hoặc Nginx, sau đó gọi vào app bằng HTTP trong mạng nội bộ. Yêu cầu bảo mật cao thì mã hóa cả đoạn trong.
# backend-4
- Path variable và query param dùng khi nào? => Path để chỉ đúng một tài nguyên: \`/users/1\`. Query để lọc, sắp xếp, phân trang: \`/users?role=admin&page=2\`.
- Vì sao không nên để token hay mật khẩu trên URL? => URL bị ghi vào log server, lịch sử trình duyệt và header \`Referer\`. Nên để trong header hoặc body.
- \`Content-Type\` và \`Accept\` khác nhau thế nào? => \`Content-Type\` nói dữ liệu mình gửi là kiểu gì, sai thì server trả 415. \`Accept\` nói mình muốn nhận kiểu gì.
# backend-5
- 502, 503 và 504 khác nhau thế nào? => 502: gateway nhận response hỏng hoặc không kết nối được phía sau. 503: dịch vụ đang quá tải hoặc bảo trì. 504: gateway chờ phía sau quá lâu.
- Trả 200 cho mọi trường hợp rồi báo lỗi trong body có ổn không? => Không nên. Hệ thống giám sát, cache, cơ chế thử lại đều dựa vào mã trạng thái nên sẽ hiểu nhầm là thành công.
- Body báo lỗi nên có gì? => Mã lỗi riêng của hệ thống, câu mô tả, danh sách field sai và trace ID để tra log. Không trả stack trace. Có thể theo chuẩn \`ProblemDetail\` của Spring.
# backend-6
- Thứ tự các lớp có quan trọng không? => Có. Trace ID và log nên đứng đầu để ghi được cả request bị chặn. Xác thực phải đứng trước phân quyền.
- Viết middleware ghi thời gian xử lý trong Spring thế nào? => Kế thừa \`OncePerRequestFilter\`, lấy giờ trước khi gọi \`chain.doFilter()\`, ghi log trong \`finally\` để có lỗi vẫn ghi được.
- Middleware còn nghĩa nào khác không? => Có. Người ta cũng gọi phần mềm đứng giữa các hệ thống như Kafka, RabbitMQ là middleware. Nên hỏi lại người phỏng vấn đang nói nghĩa nào.
# backend-7
- NoSQL có transaction không? => Tùy loại. MongoDB hỗ trợ transaction nhiều document từ bản 4.0, nhưng tốn hiệu năng nên thường gom dữ liệu liên quan vào một document.
- PostgreSQL lưu JSON được, vậy cần MongoDB nữa không? => Nhiều trường hợp là không. \`jsonb\` có index và nằm chung transaction với dữ liệu khác, đủ dùng khi chỉ một phần dữ liệu linh hoạt.
- Dùng cả hai loại thì giữ khớp dữ liệu thế nào? => Chọn một nơi là nguồn đúng, thường là SQL. Nơi còn lại cập nhật qua sự kiện, chấp nhận trễ một chút và có cách đồng bộ lại.
# backend-8
- JPA, Hibernate và Spring Data JPA khác nhau thế nào? => JPA là bộ quy ước. Hibernate là thư viện làm theo quy ước đó. Spring Data JPA bọc bên ngoài, chỉ cần khai báo interface repository.
- Làm sao biết ORM đang sinh ra SQL gì? => Bật log \`org.hibernate.SQL\` ở máy dev, đếm số câu truy vấn trong test. Thấy chậm thì lấy câu đó chạy \`EXPLAIN\`.
- Dùng ORM thì có hết SQL Injection không? => Chỉ an toàn khi truyền tham số. Tự nối chuỗi vào JPQL hoặc native query thì vẫn dính.
# backend-9
- Có 3 server thì session lưu ở đâu? => Lưu chung ở Redis bằng Spring Session. Cách khác là sticky session, nhưng máy đó chết thì user bị đăng xuất.
- Session fixation là gì? => Kẻ xấu gài sẵn mã session cho nạn nhân rồi dùng chính mã đó sau khi nạn nhân đăng nhập. Cách chống: đổi mã session ngay khi đăng nhập, Spring Security làm sẵn.
- Web nội bộ chỉ chạy trên trình duyệt thì chọn gì? => Session trong cookie \`HttpOnly\` là đủ, đơn giản và đăng xuất có hiệu lực ngay.
# backend-10
- Payload của JWT có được mã hóa không? => Không, chỉ là Base64Url, ai cũng đọc được. Chữ ký chỉ chống sửa. Vì vậy không để mật khẩu hay dữ liệu nhạy cảm vào.
- Ký bằng HS256 và RS256 khác nhau thế nào? => HS256 dùng chung một khóa để ký và kiểm tra. RS256 ký bằng khóa riêng, kiểm tra bằng khóa công khai, nên hợp khi nhiều service cùng cần kiểm tra.
- API key khác access token thế nào? => API key thường đại diện cho một ứng dụng và sống lâu. Access token thường đại diện cho một user, sống ngắn và có phạm vi quyền.
# backend-11
- Đăng nhập sai thì nên báo lỗi thế nào? => Báo chung "Sai tài khoản hoặc mật khẩu". Nói rõ "tài khoản không tồn tại" là giúp kẻ xấu dò ra email có thật.
- SSO là gì? => Đăng nhập một lần rồi vào được nhiều hệ thống. Các hệ thống tin vào một nơi xác thực chung như Keycloak, qua OpenID Connect hoặc SAML.
- Nhập mật khẩu rồi thêm câu hỏi bí mật có phải hai yếu tố không? => Không, cả hai đều là "thứ bạn biết". Phải khác loại, ví dụ thêm OTP từ ứng dụng hoặc khóa bảo mật.
# backend-12
- Ẩn nút Xóa trên giao diện là đủ chưa? => Chưa. Người dùng vẫn gọi thẳng API được. Giao diện chỉ để dễ dùng, backend luôn phải tự kiểm tra.
- User có quyền xem đơn, sao vẫn phải kiểm tra thêm? => Vì phải xem đơn đó có phải của họ không. Bỏ qua bước này thì đổi ID trên URL là xem được đơn người khác, gọi là IDOR.
- RBAC và ABAC khác nhau thế nào? => RBAC phân quyền theo vai trò, dễ quản lý. ABAC xét theo thuộc tính như phòng ban, giờ, chủ sở hữu, linh hoạt hơn nhưng phức tạp hơn.
# backend-13
- Có thể cache ở những tầng nào? => Trình duyệt, CDN, bộ nhớ trong app như Caffeine, Redis dùng chung, và bộ đệm của chính DB. Càng gần người dùng càng nhanh nhưng càng khó xóa.
- Cache trong app và Redis khác nhau thế nào? => Cache trong app nhanh nhất nhưng mỗi máy một bản, dễ lệch nhau. Redis dùng chung cho mọi máy nhưng tốn một lần gọi mạng.
- Tỷ lệ hit thấp thì làm gì? => Xem key có quá chi tiết, TTL quá ngắn hoặc bộ nhớ đầy nên bị đẩy ra không. Dữ liệu vốn ít được đọc lại thì bỏ cache cho đơn giản.
# backend-14
- Load balancer tầng 4 và tầng 7 khác nhau thế nào? => Tầng 4 chia theo IP và cổng, rất nhanh nhưng không hiểu nội dung. Tầng 7 đọc được HTTP nên chia theo URL, header và giải mã HTTPS được.
- Bản thân load balancer chết thì sao? => Chạy ít nhất hai cái, cái dự phòng nhận IP khi cái chính hỏng. Trên cloud thì nhà cung cấp lo phần này.
- App cần gì để chạy được sau load balancer? => Không giữ trạng thái riêng ở từng máy: session để ở Redis, file để ở kho chung, job hẹn giờ phải có khóa để không chạy trùng.
# backend-15
- Image và container khác nhau thế nào? => Image là bản đóng gói chỉ đọc, như class. Container là bản đang chạy, như object. Một image chạy được nhiều container.
- Xóa container thì dữ liệu bên trong ra sao? => Mất theo. Dữ liệu cần giữ như file của DB phải để ở volume.
- Làm sao để image Spring Boot nhỏ và build nhanh? => Build nhiều bước, bước cuối chỉ có JRE và file jar. Copy \`pom.xml\` và tải thư viện trước khi copy code để dùng lại cache. Chạy bằng user thường, không dùng root.
# backend-16
- Vì sao mỗi service nên có DB riêng? => Để đổi cấu trúc bảng mà không làm hỏng service khác. Dùng chung DB thì các service vẫn dính chặt nhau, chỉ có thêm phần phức tạp.
- Cần dữ liệu của service khác thì lấy thế nào? => Gọi API khi cần số liệu mới nhất, hoặc nhận sự kiện rồi giữ một bản sao phần cần đọc. Không đọc thẳng DB của họ.
- Một nghiệp vụ chạm 3 service thì giữ dữ liệu đúng thế nào? => Dùng Saga: mỗi service làm phần mình, bước sau lỗi thì chạy thao tác bù cho các bước trước. Gửi sự kiện thì kèm outbox để không mất.
# backend-17
- Nhận webhook xong nên xử lý thế nào? => Kiểm tra chữ ký, lưu sự kiện, trả 200 ngay rồi xử lý sau qua queue. Xử lý lâu thì bên gửi tưởng lỗi và gửi lại.
- Khi nào polling lại hợp lý hơn? => Khi hệ thống không mở được cổng ra Internet, bên kia không có webhook, hoặc chỉ cần cập nhật vài lần một ngày.
- Test webhook ở máy cá nhân thế nào? => Dùng ngrok hoặc công cụ tương tự để có địa chỉ công khai trỏ về máy, hoặc lưu lại một request mẫu rồi tự gửi lại.
# backend-18
- Một việc bị chạy hai lần thì xử lý sao? => Làm cho worker idempotent: lưu mã việc đã xử lý với ràng buộc unique, gặp lại thì bỏ qua.
- Việc cứ lỗi mãi thì sao? => Thử lại vài lần với thời gian chờ tăng dần, quá số lần thì chuyển sang dead letter queue và báo người xem.
- Sao không dùng \`@Async\` cho đơn giản? => Dùng được với việc không quan trọng. Nhưng việc nằm trong RAM, app tắt là mất, và không chia cho máy khác được. Việc quan trọng nên dùng queue thật.
# backend-19
- Nên giới hạn theo IP hay theo user? => Đã đăng nhập thì theo user hoặc API key. Chưa đăng nhập thì theo IP, nhưng nới tay vì cả công ty có thể chung một IP. API đăng nhập nên kết hợp IP và tài khoản.
- Fixed window có nhược điểm gì? => Dồn request ở cuối phút này và đầu phút sau thì gần gấp đôi giới hạn. Token bucket hoặc sliding window xử lý tốt hơn.
- Client nhận 429 thì nên làm gì? => Chờ theo \`Retry-After\`, hoặc chờ tăng dần có thêm chút ngẫu nhiên. Gọi lại ngay chỉ làm tình hình tệ hơn.
# backend-20
- 408 và 504 khác nhau thế nào? => 408: server chờ client gửi request quá lâu. 504: gateway chờ service phía sau quá lâu. Còn client tự hết giờ chờ thì chỉ nhận exception, không có mã HTTP nào.
- Các tầng nên đặt timeout thế nào? => Tầng ngoài dài hơn tầng trong. Ví dụ gateway 10 giây, service 8 giây, gọi DB 5 giây, để tầng trong kịp báo lỗi rõ ràng.
- Ngoài gọi API còn chỗ nào cần timeout? => Lấy kết nối từ connection pool, câu truy vấn DB, transaction, lệnh Redis và chờ khóa.
`;
