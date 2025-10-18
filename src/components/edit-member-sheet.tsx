'use client';

import { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format, parseISO } from 'date-fns';
import { CalendarIcon, BrainCircuit, Trash2, Loader2, Sparkles } from 'lucide-react';

import { type FamilyMember, type SuggestedConnection } from '@/lib/types';
import { handleSuggestConnections } from '@/app/actions';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { ScrollArea } from './ui/scroll-area';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  dateOfBirth: z.string().optional(),
  placeOfBirth: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface EditMemberSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (member: FamilyMember) => void;
  onDelete: (memberId: string) => void;
  member: FamilyMember | null;
  allMembers: FamilyMember[];
}

export function EditMemberSheet({ isOpen, onOpenChange, onSave, onDelete, member, allMembers }: EditMemberSheetProps) {
  const { toast } = useToast();
  const [suggestions, setSuggestions] = useState<SuggestedConnection[]>([]);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [date, setDate] = useState<Date | undefined>(member?.dateOfBirth ? parseISO(member.dateOfBirth) : undefined);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      dateOfBirth: '',
      placeOfBirth: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset(
        member
          ? {
              name: member.name,
              dateOfBirth: member.dateOfBirth,
              placeOfBirth: member.placeOfBirth,
            }
          : { name: '', dateOfBirth: '', placeOfBirth: '' }
      );
      setDate(member?.dateOfBirth ? parseISO(member.dateOfBirth) : undefined);
      setSuggestions([]);
      setIsSuggesting(false);
    }
  }, [isOpen, member, form]);

  const onSubmit = (values: FormValues) => {
    const memberData: FamilyMember = {
      id: member?.id || crypto.randomUUID(),
      position: member?.position || { x: 0, y: 0 },
      ...values,
      dateOfBirth: date ? date.toISOString() : undefined,
    };
    onSave(memberData);
  };

  const handleSuggest = async () => {
    if (!member) return;
    setIsSuggesting(true);
    setSuggestions([]);
    const result = await handleSuggestConnections({
      familyMembers: allMembers,
      currentMemberId: member.id,
    });
    setIsSuggesting(false);
    if (result.success) {
      setSuggestions(result.data || []);
      if(!result.data || result.data.length === 0) {
        toast({ title: "No strong connections found", description: "The AI couldn't find any likely connections." });
      }
    } else {
      toast({
        variant: 'destructive',
        title: 'Suggestion Failed',
        description: result.error,
      });
    }
  };

  const getMemberNameById = (id: string) => allMembers.find((m) => m.id === id)?.name || 'Unknown';

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle>{member ? 'Edit Family Member' : 'Add Family Member'}</SheetTitle>
          <SheetDescription>
            {member ? 'Update the details for this family member.' : 'Enter the details for a new family member.'}
          </SheetDescription>
        </SheetHeader>
        <Separator className="my-4" />
        <ScrollArea className="flex-grow pr-6 -mr-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., John Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dateOfBirth"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date of Birth</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={'outline'}
                            className={cn('w-full pl-3 text-left font-normal', !field.value && 'text-muted-foreground')}
                          >
                            {date ? format(date, 'PPP') : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={date}
                          onSelect={(d) => {
                            setDate(d);
                            field.onChange(d?.toISOString());
                          }}
                          disabled={(date) => date > new Date() || date < new Date('1700-01-01')}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="placeOfBirth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Place of Birth</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., London, UK" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>

          {member && allMembers.length > 1 && (
            <div className="mt-8">
              <Separator />
              <div className="mt-6">
                <h3 className="text-lg font-semibold font-headline mb-2">AI Suggestions</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Let AI analyze your family tree to find potential connections for {member.name}.
                </p>
                <Button onClick={handleSuggest} disabled={isSuggesting} className="w-full" variant="outline">
                  {isSuggesting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <BrainCircuit className="mr-2 h-4 w-4" />
                  )}
                  Suggest Connections
                </Button>
              </div>

              {(isSuggesting || suggestions.length > 0) && (
                <div className="mt-6 space-y-3">
                  {isSuggesting && <p className="text-sm text-muted-foreground flex items-center"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Searching for connections...</p>}
                  {suggestions.map((s) => (
                    <div key={s.memberId} className="p-3 bg-muted/50 rounded-lg border border-dashed">
                      <div className="flex items-center justify-between">
                         <div className="flex items-center gap-2">
                           <Sparkles className="h-4 w-4 text-accent" />
                           <p className="text-sm font-medium">
                            <span className="capitalize">{s.relationship}</span>: {getMemberNameById(s.memberId)}
                           </p>
                         </div>
                         <p className="text-xs text-muted-foreground">
                           {Math.round(s.confidence * 100)}% sure
                         </p>
                      </div>
                       <p className="text-xs text-muted-foreground mt-1 pl-6">Based on shared details, this is a potential connection.</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </ScrollArea>
        <SheetFooter className="mt-auto pt-4 border-t">
          <div className="flex w-full justify-between">
            {member && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" type="button">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete {member.name} from your family tree. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDelete(member.id)}>Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
            {!member && <div/>}
            <Button onClick={form.handleSubmit(onSubmit)} type="submit">
              Save Changes
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
