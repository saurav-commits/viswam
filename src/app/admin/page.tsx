import { TopNav } from '@/components/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Video, FileText, Bell, TrendingUp, MoreVertical, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';

const data = [
  { name: 'Mon', students: 240, sessions: 4 },
  { name: 'Tue', students: 300, sessions: 6 },
  { name: 'Wed', students: 200, sessions: 3 },
  { name: 'Thu', students: 278, sessions: 5 },
  { name: 'Fri', students: 189, sessions: 2 },
  { name: 'Sat', students: 239, sessions: 7 },
  { name: 'Sun', students: 349, sessions: 4 },
];

export default function SuperuserDashboard() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <TopNav title="Admin Command Center" />
      <div className="p-6 space-y-8 max-w-[1600px] mx-auto w-full">
        {/* Management Actions */}
        <div className="flex flex-wrap gap-4 items-center justify-between">
           <h3 className="text-xl font-headline font-bold">Platform Status</h3>
           <div className="flex gap-3">
             <Button className="bg-primary hover:bg-primary/90 rounded-xl">
               <Plus className="w-4 h-4 mr-2" /> New Session
             </Button>
             <Button variant="outline" className="rounded-xl border-white/10">
               <Bell className="w-4 h-4 mr-2" /> Notify All
             </Button>
           </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Active Students', value: '2,845', icon: Users, color: 'text-primary', bg: 'bg-primary/10' },
            { label: 'Sessions This Month', value: '128', icon: Video, color: 'text-accent', bg: 'bg-accent/10' },
            { label: 'Tests Conducted', value: '42', icon: FileText, color: 'text-tertiary', bg: 'bg-tertiary/10' },
            { label: 'Growth', value: '+12.5%', icon: TrendingUp, color: 'text-green-400', bg: 'bg-green-400/10' },
          ].map((stat, i) => (
            <Card key={i} className="bg-card border-white/5">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={cn("p-2 rounded-lg", stat.bg)}>
                    <stat.icon className={cn("w-5 h-5", stat.color)} />
                  </div>
                  <MoreVertical className="w-4 h-4 text-muted-foreground cursor-pointer" />
                </div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 bg-card border-white/5">
            <CardHeader>
              <CardTitle className="text-lg">Student Activity (Weekly)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data}>
                    <defs>
                      <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#105DFB" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#105DFB" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                    <XAxis dataKey="name" stroke="#A1A0A3" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#A1A0A3" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#12151C', border: '1px solid #ffffff10', borderRadius: '12px' }}
                      itemStyle={{ color: '#ffffff' }}
                    />
                    <Area type="monotone" dataKey="students" stroke="#105DFB" strokeWidth={3} fillOpacity={1} fill="url(#colorStudents)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-white/5">
            <CardHeader>
              <CardTitle className="text-lg">Content Delivery</CardTitle>
            </CardHeader>
            <CardContent>
               <div className="space-y-6">
                 {[
                   { label: 'Ray Optics', progress: 85, color: 'bg-primary' },
                   { label: 'Waves', progress: 40, color: 'bg-accent' },
                   { label: 'Thermodynamics', progress: 65, color: 'bg-tertiary' },
                   { label: 'Modern Physics', progress: 20, color: 'bg-blue-400' },
                 ].map((course, idx) => (
                   <div key={idx} className="space-y-2">
                     <div className="flex justify-between text-xs">
                       <span>{course.label}</span>
                       <span className="text-muted-foreground">{course.progress}% Uploaded</span>
                     </div>
                     <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                       <div className={cn("h-full rounded-full", course.color)} style={{ width: `${course.progress}%` }} />
                     </div>
                   </div>
                 ))}
               </div>
               <Button variant="outline" className="w-full mt-8 rounded-xl border-white/10">Manage Course Content</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
