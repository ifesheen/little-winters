// One entry per window: something to watch, a bright line, a kind deed, an affirmation.
const FROM = "Feshi";
const DAYS = [
 ["Klaus","Film · 2019","One small kind act can warm a whole town.","You don't have to do something huge today to matter.","Send a voice note to a friend you've been missing.","I am a warm place for the people I love."],
 ["Paddington 2","Film · 2017","The kindest bear alive, and a perfect movie.","Your gentleness is not a weakness. It is your light.","Give someone a sincere compliment, out loud.","I shine without having to be loud."],
 ["The Holiday","Film · 2006","For when you need a fresh start and a cosy cottage.","The best surprises often arrive after you stop forcing things.","Make a hot drink for someone without being asked.","I am open to good surprises."],
 ["Ted Lasso","Series · 2020","Hope, biscuits and people who learn to be better.","Something good can still happen today. Leave the door open.","Thank someone whose work usually goes unnoticed.","I choose to believe in good things."],
 ["Little Women","Film · 2019","Sisters, big dreams and a very warm house.","Your dream is allowed to look different from everyone else's.","Share a book you loved with someone.","My way of living my life is valid."],
 ["Home Alone","Film · 1990","The classic. Hot chocolate is strongly advised.","You are braver than the noises you imagine at night.","Check on a neighbour or someone who lives alone.","I can take care of myself, and I can ask for help."],
 ["Gilmore Girls","Series · 2000","Fast talk, small town, endless coffee.","Home can be a person, a mug, or a Tuesday phone call.","Call someone in your family just to chat.","I belong, exactly as I am."],
 ["Arthur Christmas","Film · 2011","Proof that every single person counts.","Being the one who cares is never silly.","Finish one small promise you made to someone.","My care makes a difference."],
 ["Amélie","Film · 2001","Tiny secret joys, painted in red and green.","Today is full of little things waiting to be noticed.","Leave a kind anonymous note somewhere.","I notice beauty, and it notices me back."],
 ["The Polar Express","Film · 2004","A midnight train for anyone who stopped believing.","You can be grown up and still keep some wonder.","Do one thing that made you happy as a child.","I keep my sense of wonder."],
 ["Schitt's Creek","Series · 2015","Lose everything, find the good stuff.","Starting over is not the same as going backwards.","Give away one thing you no longer use to someone who will.","I can begin again, as many times as I need."],
 ["My Neighbor Totoro","Film · 1988","Soft, green and quiet. A hug for your nervous system.","Rest is part of the story, not a break from it.","Water a plant, or feed the birds.","I am allowed to rest."],
 ["Chef","Film · 2014","Good food, a road trip and getting your joy back.","Make something with your hands and watch your mind settle.","Cook or share a snack with someone.","What I make with love is enough."],
 ["It's a Wonderful Life","Film · 1946","For the days you wonder if you matter. You do.","You have changed lives in ways nobody told you about.","Tell someone how they changed something for you.","My life touches other lives."],
 ["Frozen","Film · 2013","Sing loudly. Nobody is judging.","The parts you hide may be the parts that make you magical.","Let someone go ahead of you in a queue.","I don't need to hide my power."],
 ["Anne with an E","Series · 2017","A girl with a huge imagination and a bigger heart.","Your big feelings mean you are fully alive.","Write down three good things and share one.","My imagination is a gift."],
 ["The Secret Life of Walter Mitty","Film · 2013","Stop daydreaming for a minute and get on the helicopter.","One brave yes can redraw your whole map.","Try something new today, however small.","I am ready for my own adventure."],
 ["Chocolat","Film · 2000","A little sweetness changes a whole village.","You deserve sweetness, not only after you've earned it.","Bring a treat to share.","I let myself enjoy things."],
 ["Elf","Film · 2003","Unreasonable amounts of joy.","Your enthusiasm might be exactly what the room needs.","Smile first. Say good morning like you mean it.","My joy is welcome here."],
 ["Soul","Film · 2020","A reminder that living is the point.","A good day can be a slice of pizza and a falling leaf.","Take a ten-minute walk and leave your phone in your pocket.","I am already living, not waiting to."],
 ["The Intern","Film · 2015","Kindness and experience never go out of style.","It is never too late to be a beginner.","Ask someone older for a story, and really listen.","I have time to grow."],
 ["Heartstopper","Series · 2022","Tender friendships and tiny animated sparks.","The right people will make you feel more like yourself.","Tell a friend one thing you love about them.","I deserve gentle, honest love."],
 ["The Great British Bake Off","Series · 2010","Cakes, a tent, and people cheering for each other.","You can wobble like a soggy bake and still be wonderful.","Forgive yourself for one small thing.","I am learning, and that is lovely."],
 ["Love Actually","Film · 2003","The Christmas Eve one. Keep tissues nearby.","Love is all around, including the love you keep giving.","Message everyone you're grateful for. Even one line counts.","I am loved, and I have love to give."]
].map(([title, kind, why, line, deed, affirm]) => ({ title, kind, why, line, deed, affirm }));
