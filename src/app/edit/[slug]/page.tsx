import { authOptions } from "@/pages/api/auth/[...nextauth]";
import { connectDB } from "@/Utils/db";
import { ObjectId } from "mongodb";
import { getServerSession } from "next-auth";

interface SlugPageProps
{
    params : {
        slug: string;
    }
}

interface PostDoc{
    _id: ObjectId;
    title?: string;
    content?: string;
    email?: string;
}

// DB 사용 (.env 파일의 값을 가져온다 || "" : 만약 못가져오면 빈문자)
const dbName = process.env.DB_NAME || "board"

export default async function Edit({params} : SlugPageProps){

    const session = await getServerSession(authOptions);
        if(!session){
            // 로그인 중이 아니면 로그인 안한 화면 보여주기
    
            return(
                <div className="flex items-center justify-center min-h-[calc(100vh-100px)]">
                    <h2 className="text-2xl">로그인이 필요해요</h2>
                </div>
            )
        }

    const { slug } = await params;

     const db = (await connectDB).db(dbName)
     const docs: PostDoc | null = await db.collection<PostDoc>('post').findOne({_id:ObjectId.createFromHexString(params.slug)})
     if (!docs) {
        return <div>문서를 찾을 수 없습니다.</div>
     }
    if(session.user?.email === docs.email){
    const resultIdString = docs._id.toString();

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <div className="w-full max-w-lg bg-white rounded-lg shadow-xl p-6 md:p-8 space-y-6">
                <h4 className="text-3xl font-extrabold text-center text-gray-800 tracking-tight">게시글 수정</h4>
                <form action="/api/post/edit" method="POST" className="space-y-4">
                    <input type="hidden" name="id" value={resultIdString} />
                    <input name="title" placeholder="글 제목을 입력하세요" defaultValue={docs.title}
                        className="w-full p-4 text-gray-700 bg-gray-50 border border-gray-300 rounded-lg 
                        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                    />
                    <textarea name="content" placeholder="글 내용을 입력하세요" rows={6} defaultValue={docs.content}
                        className="w-full p-4 text-gray-700 bg-gray-50 border border-gray-300 rounded-lg 
                        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 resize-none"
                    ></textarea>
                    <button type="submit"
                        className="w-full py-3 px-6 bg-blue-600 text-white font-semibold rounded-lg 
                        shadow-md hover:bg-blue-700 transition duration-300 transform hover:scale-105 focus:outline-none 
                        focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 cursor-pointer"
                    >수정하기</button>
                </form>
            </div>
        </div>
    )
}

return(
    <div className="flex items-center justify-center min-h-[calc(100vh-100px)]">
        <h2 className="text-2xl">
            글 수정은 작성자만 가능해요
        </h2>
    </div>
)

}