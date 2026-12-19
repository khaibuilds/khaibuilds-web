export type Locale = "en" | "vi";
export type Section =
  | "home" | "services" | "projects" | "domains" | "about"
  | "collaborate" | "contact" | "privacy" | "terms";

const sectionPaths: Record<Section, string> = {
  home: "",
  services: "services",
  projects: "projects",
  domains: "domains",
  about: "about",
  collaborate: "collaborate",
  contact: "contact",
  privacy: "privacy",
  terms: "terms"
};
export const sections = Object.keys(sectionPaths) as Section[];
export function pageHref(section: Section, locale: Locale): string {
  const lang = locale === "vi" ? "/vi" : "";
  const path = sectionPaths[section];
  return path ? `${lang}/${path}/` : `${lang}/`;
}

type Page = {
  eyebrow: string;
  title: string;
  description: string;
  label: string;
  paragraphs: string[];
  included?: string[];
  notIncluded?: string[];
};
type Dictionary = {
  nav: { services:string; projects:string; domains:string; about:string };
  contact: string;
  privacy: string; terms: string; language: string;
  stay: string;
  approach: string; scopeTitle: string;
  exclusionsTitle: string; inquire: string; backToServices: string;
  steps: { title:string; detail:string }[];
  pages: Record<Section,Page>;
};

export const content: Record<Locale,Dictionary> = {
  en: {
    nav: {
      services: "Services",
      projects: "Examples",
      domains: "Domains",
      about: "About me"
    },
    contact: "Contact",
    privacy: "Privacy",
    terms: "Terms",
    language: "Language",
    stay: "Keep English",
    approach: "How we’ll work together",
    scopeTitle: "Typically included",
    exclusionsTitle: "Outside the basic scope",
    inquire: "Email me about this",
    backToServices: "View all services",
    steps: [
      {
        title: "Show me the problem",
        detail: "Send a public link or a screenshot, what happened and what you expected."
      },
      {
        title: "Agree on the work",
        detail: "We choose the pages, browsers and checks that matter, then agree on a price, timeline and revisions."
      },
      {
        title: "Check the result",
        detail: "I send the changes or findings, explain what I tested and give you the steps to check for yourself."
      }
    ],
    pages: {
      home: {
        eyebrow: "Independent web developer",
        title: "I fix websites. I build tools.",
        description: "I’m Khai Bui, a freelance developer in Vietnam. I fix mobile layout issues, build browser tools for repetitive tasks and test websites before launch.",
        label: "What I can help with",
        paragraphs: []
      },
      services: {
        eyebrow: "Services",
        title: "What needs work?",
        description: "Choose the task closest to yours. Each service describes what I’ll deliver, what to send and how we’ll check the result.",
        label: "Web services",
        paragraphs: []
      },
      projects: {
        eyebrow: "Live examples",
        title: "Try a tool and a layout fix.",
        description: "I built these two examples for KhaiBuilds. Clean up a list in your browser, then compare a mobile layout before and after a CSS fix.",
        label: "Two ways to test my work",
        paragraphs: []
      },
      domains: {
        eyebrow: "Domains",
        title: "Explore domain opportunities.",
        description: "Selected domain names available for collaboration, leasing or transfer discussions. Terms are agreed separately.",
        label: "Domain opportunities",
        paragraphs: []
      },
      about: {
        eyebrow: "About KhaiBuilds",
        title: "Hi, I’m Khai Bui.",
        description: "I’m an independent web developer based in Vietnam (UTC+7). KhaiBuilds is where I share my work and take on freelance projects.",
        label: "How I approach a task",
        paragraphs: [
          "If a menu won’t open on a phone, I start with the page, device and exact steps that trigger it. Then I fix the cause and check the menu on the other screen sizes we agreed on.",
          "For a new tool, I start with a sample input and the result you need. We agree on what should happen with missing or unusual values before I write the interface.",
          "I use AI to help with parts of development and documentation. I review the code, test the result and take responsibility for what I deliver."
        ]
      },
      collaborate: {
        eyebrow: "Collaboration",
        title: "Working on a project together?",
        description: "Tell me what you’re building, who it’s for and which part you’d like me to handle.",
        label: "What to include",
        paragraphs: [
          "A short description, the current stage and the decision you need are enough to start. For a domain inquiry, include the name and intended use.",
          "We’ll agree on responsibilities, deadlines and terms in writing before starting."
        ]
      },
      contact: {
        eyebrow: "Contact",
        title: "Tell me what you need.",
        description: "Send me a link or a screenshot and describe what you’d like to change. I work by email from Vietnam (UTC+7).",
        label: "A useful first message",
        paragraphs: [
          "For a bug, include your device, browser and the steps that show the problem. For a tool, send a sample input and the result you expect.",
          "Share only public links or examples with private details removed. Keep passwords and access keys out of email."
        ]
      },
      privacy: {
        eyebrow: "Privacy",
        title: "How information is handled.",
        description: "This static website has no contact forms, accounts, payments or marketing analytics.",
        label: "Website and email",
        paragraphs: [
          "If you email hi@khaibuilds.com, your email address and message are handled by the email providers involved so the inquiry can be read and answered.",
          "Hosting providers may process technical connection data. The website stores a selected language preference in your browser and may remember when a language suggestion is dismissed. For privacy questions or requests, email hi@khaibuilds.com.",
          "The list example runs in this tab. It does not send your text to a server or save it in site storage."
        ]
      },
      terms: {
        eyebrow: "Terms",
        title: "Terms of use.",
        description: "The information on this website is for discussion and does not create a binding offer.",
        label: "Services and domains",
        paragraphs: [
          "We agree separately on the scope, price, delivery, ownership and support for each project.",
          "Domain availability can change. Any transfer, lease or partnership requires separate verification and agreement. These website terms do not replace an individual written contract."
        ]
      }
    }
  },
  vi: {
    nav: {
      services: "Dịch vụ",
      projects: "Ví dụ",
      domains: "Tên miền",
      about: "Giới thiệu"
    },
    contact: "Liên hệ",
    privacy: "Quyền riêng tư",
    terms: "Điều khoản",
    language: "Ngôn ngữ",
    stay: "Giữ tiếng Việt",
    approach: "Cách tôi làm việc với bạn",
    scopeTitle: "Thường bao gồm",
    exclusionsTitle: "Chưa bao gồm",
    inquire: "Trao đổi qua email",
    backToServices: "Xem tất cả dịch vụ",
    steps: [
      {
        title: "Mô tả vấn đề",
        detail: "Gửi đường dẫn công khai hoặc ảnh chụp, kèm kết quả hiện tại và điều bạn mong muốn."
      },
      {
        title: "Thống nhất công việc",
        detail: "Hai bên chọn trang, trình duyệt và tiêu chí cần kiểm tra, sau đó chốt chi phí, thời hạn và số lần chỉnh sửa."
      },
      {
        title: "Kiểm tra kết quả",
        detail: "Tôi gửi bản sửa hoặc báo cáo, ghi rõ những gì đã kiểm tra và hướng dẫn bạn tự kiểm tra lại."
      }
    ],
    pages: {
      home: {
        eyebrow: "Lập trình viên web độc lập",
        title: "Tôi sửa website. Tôi làm công cụ.",
        description: "Tôi là Khải, lập trình viên tự do tại Việt Nam. Tôi sửa lỗi hiển thị trên điện thoại, làm công cụ chạy trong trình duyệt và kiểm thử website trước khi ra mắt.",
        label: "Tôi có thể giúp gì?",
        paragraphs: []
      },
      services: {
        eyebrow: "Dịch vụ",
        title: "Bạn cần hỗ trợ việc gì?",
        description: "Chọn công việc gần nhất với nhu cầu của bạn để xem cần chuẩn bị gì, bạn sẽ nhận được gì và cách kiểm tra kết quả.",
        label: "Dịch vụ web",
        paragraphs: []
      },
      projects: {
        eyebrow: "Ví dụ tương tác",
        title: "Bạn có thể thử ngay.",
        description: "Tôi làm hai ví dụ này cho KhaiBuilds. Bạn có thể thử lọc dòng trùng trong một danh sách rồi so sánh giao diện điện thoại trước và sau khi sửa CSS.",
        label: "Hai ví dụ để bạn tự kiểm tra",
        paragraphs: []
      },
      domains: {
        eyebrow: "Tên miền",
        title: "Cơ hội từ tên miền.",
        description: "Tên miền ưu tiên hợp tác khai thác, cho thuê hoặc chuyển nhượng. Phương án thực hiện được trao đổi riêng.",
        label: "Danh mục cơ hội tên miền",
        paragraphs: []
      },
      about: {
        eyebrow: "Về KhaiBuilds",
        title: "Chào bạn, tôi là Khải.",
        description: "Tôi làm web độc lập tại Việt Nam (UTC+7) với tên Khai Bui. KhaiBuilds là nơi tôi giới thiệu công việc và nhận dự án.",
        label: "Cách tôi giải quyết vấn đề",
        paragraphs: [
          "Khi một menu không mở được trên điện thoại, tôi bắt đầu từ đường dẫn, thiết bị và các bước gây lỗi. Sau khi sửa, tôi kiểm tra lại trên những kích thước màn hình hai bên đã chọn.",
          "Khi làm tiện ích, tôi bắt đầu bằng một ví dụ về dữ liệu đầu vào và kết quả bạn cần. Hai bên thống nhất cách xử lý dữ liệu bị thiếu hoặc khác thường trước khi làm giao diện.",
          "Tôi dùng AI hỗ trợ một số khâu viết mã và tài liệu. Tôi trực tiếp rà soát mã, kiểm thử và chịu trách nhiệm về kết quả bàn giao."
        ]
      },
      collaborate: {
        eyebrow: "Hợp tác",
        title: "Bạn có đề xuất hợp tác?",
        description: "Hãy giới thiệu dự án, người sử dụng và phần việc bạn muốn tôi đảm nhận.",
        label: "Thông tin cần trao đổi",
        paragraphs: [
          "Bạn chỉ cần mô tả ngắn về ý tưởng, tiến độ và việc cần quyết định. Với đề xuất về tên miền, hãy nêu tên miền và mục đích sử dụng.",
          "Hai bên sẽ thống nhất bằng văn bản về trách nhiệm, thời hạn và điều kiện hợp tác trước khi bắt đầu."
        ]
      },
      contact: {
        eyebrow: "Liên hệ",
        title: "Bạn cần tôi hỗ trợ gì?",
        description: "Hãy gửi đường dẫn hoặc ảnh chụp và mô tả điều bạn muốn thay đổi. Tôi trao đổi qua email theo giờ Việt Nam (UTC+7).",
        label: "Nội dung thư đầu tiên",
        paragraphs: [
          "Nếu cần sửa lỗi, hãy ghi thiết bị, trình duyệt và các bước gây lỗi. Nếu cần làm công cụ, hãy gửi dữ liệu mẫu và kết quả mong muốn.",
          "Chỉ gửi liên kết công khai hoặc ví dụ đã ẩn thông tin riêng tư. Đừng gửi mật khẩu hay khóa truy cập qua email."
        ]
      },
      privacy: {
        eyebrow: "Quyền riêng tư",
        title: "Thông tin được xử lý như thế nào?",
        description: "Website tĩnh này không có biểu mẫu liên hệ, tài khoản, thanh toán hay công cụ phân tích tiếp thị.",
        label: "Website và email",
        paragraphs: [
          "Nếu bạn gửi thư đến hi@khaibuilds.com, địa chỉ và nội dung thư sẽ được các nhà cung cấp email liên quan xử lý để tiếp nhận và phản hồi yêu cầu.",
          "Nhà cung cấp hạ tầng có thể xử lý dữ liệu kết nối kỹ thuật. Website có thể lưu lựa chọn ngôn ngữ và trạng thái đóng gợi ý ngôn ngữ trong trình duyệt. Mọi câu hỏi hoặc yêu cầu về dữ liệu có thể gửi đến hi@khaibuilds.com.",
          "Ví dụ lọc danh sách chạy ngay trong thẻ trình duyệt. Website không gửi nội dung nhập lên máy chủ hay lưu vào bộ nhớ của trang."
        ]
      },
      terms: {
        eyebrow: "Điều khoản",
        title: "Điều khoản sử dụng.",
        description: "Thông tin trên website nhằm giới thiệu và trao đổi, chưa phải đề nghị giao kết có hiệu lực.",
        label: "Dịch vụ và tên miền",
        paragraphs: [
          "Hai bên thỏa thuận riêng về phạm vi, chi phí, thời hạn, quyền sở hữu và hỗ trợ cho từng công việc.",
          "Tình trạng tên miền có thể thay đổi. Việc chuyển nhượng, cho thuê hoặc hợp tác cần xác minh và thỏa thuận riêng. Điều khoản trên website không thay thế hợp đồng cụ thể."
        ]
      }
    }
  }
};
