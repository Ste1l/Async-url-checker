'use client'
import JobDetails from "@/components/JobDetails"
import JobForm from "@/components/JobForm"
import JobList from "@/components/JobList"

export default function Home() {
  return (
    <div className='min-h-screen bg-[#0A0A0F] text-slate-200 p-8'>
      <div className='max-w-6xl mx-auto'>
        <h1 className='text-3xl font-bold text-slate-100 mb-8'>
          URL Checker
        </h1>

        <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
          <div className='flex flex-col gap-6'>
            <JobForm />
            <JobList />
          </div>
          <div className='lg:col-span-2'>
            <JobDetails />
          </div>
        </div>
      </div>
    </div>
  )
}